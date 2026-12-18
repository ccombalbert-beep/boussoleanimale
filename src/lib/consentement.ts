// Gestion du consentement cookies (CMP maison) — RGPD / ePrivacy.
// Les catégories "audience" et "publicite" sont refusées par défaut : aucun
// script non essentiel ne doit se charger tant que `consentementDonne()` ne
// renvoie pas true pour la catégorie concernée. Incrémenter VERSION force un
// nouveau recueil de consentement (ex. si un nouveau sous-traitant apparaît).
// Aucune publicité à ce jour : le bandeau ne la propose pas. Avant d'en ajouter,
// remettre la case dans le bandeau ET passer la version à 2.
export const VERSION_CONSENTEMENT = 1;
const CLE_STOCKAGE = 'consentement-cookies';
const SIX_MOIS = 183 * 24 * 60 * 60 * 1000;

export type CategorieConsentement = 'audience' | 'publicite';

export interface Consentement {
  necessaire: true;
  audience: boolean;
  publicite: boolean;
  date: string;
  version: number;
}

// Le localStorage est modifiable par l'utilisateur ou une extension : on ne
// fait confiance qu'à un objet qui a exactement la forme écrite par
// ecrireConsentement().
function estConsentement(valeur: unknown): valeur is Consentement {
  if (typeof valeur !== 'object' || valeur === null) return false;
  const v = valeur as Record<string, unknown>;
  return (
    v.necessaire === true &&
    typeof v.audience === 'boolean' &&
    typeof v.publicite === 'boolean' &&
    typeof v.date === 'string' &&
    typeof v.version === 'number'
  );
}

export function lireConsentement(): Consentement | null {
  try {
    const brut = localStorage.getItem(CLE_STOCKAGE);
    if (!brut) return null;
    const valeur: unknown = JSON.parse(brut);
    if (!estConsentement(valeur)) return null;
    if (valeur.version !== VERSION_CONSENTEMENT) return null;
    // Le choix expire au bout de 6 mois, comme annoncé dans la politique de confidentialité.
    if (!(Date.now() - Date.parse(valeur.date) < SIX_MOIS)) return null;
    return valeur;
  } catch {
    return null;
  }
}

export function ecrireConsentement(choix: { audience: boolean; publicite: boolean }): Consentement {
  const consentement: Consentement = {
    necessaire: true,
    audience: choix.audience,
    publicite: choix.publicite,
    date: new Date().toISOString(),
    version: VERSION_CONSENTEMENT,
  };
  try {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(consentement));
  } catch {}
  window.dispatchEvent(new CustomEvent('consentement:maj', { detail: consentement }));
  return consentement;
}

// À utiliser par tout futur script tiers (mesure d'audience, régie publicitaire)
// avant de s'exécuter : if (!consentementDonne('publicite')) return;
export function consentementDonne(categorie: CategorieConsentement): boolean {
  return lireConsentement()?.[categorie] === true;
}
