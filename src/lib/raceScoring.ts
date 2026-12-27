// Primitives de scoring partagées entre le quiz race (QuizRace.tsx), le
// calculateur d'espace vital (CalculateurEspaceVital.tsx) et le diagnostic
// unifié (DiagnosticUnifie.tsx) — extraites ici pour ne pas dupliquer trois
// fois les mêmes seuils "petit/moyen/grand" et "bas/moyen/élevé".

// Vocabulaire des fiches (content.config.ts) partagé par les outils ;
// tests/types.test.ts vérifie qu'il reste identique aux schémas.
export type NiveauActivite = 'faible' | 'modere' | 'eleve' | 'tres_eleve';
export type Aboiement = 'rare' | 'occasionnel' | 'frequent';
export type Espece = 'chien' | 'chat';
export type Experience = 'debutant' | 'confirme';
export const NIVEAU_ORDRE: Record<NiveauActivite, number> = { faible: 0, modere: 1, eleve: 2, tres_eleve: 3 };

// Activité que le visiteur dit pouvoir offrir (quiz et diagnostic). « eleve »
// couvre les races 'eleve' comme 'tres_eleve' du catalogue, d'où une cible à 2.5,
// à mi-chemin entre les deux niveaux.
export type Activite = 'faible' | 'modere' | 'eleve';
export const ACTIVITE_CIBLE: Record<Activite, number> = { faible: 0, modere: 1, eleve: 2.5 };

export type TailleChien = 'petit' | 'moyen' | 'grand';
export const TAILLE_ORDRE: Record<TailleChien, number> = { petit: 0, moyen: 1, grand: 2 };

// Seuils de poids repris du calculateur d'âge (CalculateurAge.tsx) — même
// découpage "petit/moyen/grand" partout sur le site plutôt que trois
// définitions différentes. Classé sur le poids moyen de la race, pertinent
// uniquement côté chien : chez le chat, le poids ne dit presque rien du
// besoin d'espace (voir CalculateurEspaceVital.tsx).
export function tailleChien(poidsMin: number, poidsMax: number): TailleChien {
  const moyen = (poidsMin + poidsMax) / 2;
  if (moyen < 9) return 'petit';
  if (moyen < 23) return 'moyen';
  return 'grand';
}

// Surface du logement déclarée par le visiteur — utilisée par le
// calculateur d'espace vital et le diagnostic unifié.
export type Surface = 'petite' | 'moyenne' | 'grande' | 'tres_grande';
export const SURFACE_RANG: Record<Surface, number> = { petite: 0, moyenne: 1, grande: 2, tres_grande: 3 };

export type BudgetNiveau = 'bas' | 'moyen' | 'eleve';
export const BUDGET_ORDRE: Record<BudgetNiveau, number> = { bas: 0, moyen: 1, eleve: 2 };

// Seuils choisis en regardant la distribution réelle des coûts mensuels sur
// le catalogue plutôt qu'arbitrairement — coupent en trois groupes à peu
// près équilibrés (voir QuizRace.tsx, origine de ce découpage).
export function budgetRace(coutMensuelMin: number, coutMensuelMax: number): BudgetNiveau {
  const moyen = (coutMensuelMin + coutMensuelMax) / 2;
  if (moyen < 70) return 'bas';
  if (moyen < 120) return 'moyen';
  return 'eleve';
}

// Sous-ensemble de `predispositions` (content.config.ts) utilisé pour
// générer des notes de vigilance santé — volontairement séparées du score
// de compatibilité logement (CalculateurEspaceVital.tsx) : un risque de
// surpoids ou une sensibilité thermique ne rendent pas une race plus ou
// moins adaptée à un appartement donné, mais restent des conseils réels à
// connaître avant d'adopter. Affichées sur l'espace vital et le diagnostic
// unifié, jamais utilisées pour classer les races entre elles.
export interface PredispositionsSante {
  brachycephale?: boolean;
  risqueSurpoids?: boolean;
  sensibiliteChaleur?: boolean;
  sensibiliteFroid?: boolean;
}

export function notesSante(p: PredispositionsSante): string[] {
  const notes: string[] = [];
  if (p.risqueSurpoids) {
    notes.push(
      "Prédisposée au surpoids : un contrôle strict des quantités et des friandises fait une vraie différence sur sa santé et son espérance de vie."
    );
  }
  // La brachycéphalie implique déjà une intolérance à la chaleur (voir
  // scoreChien/scoreChat) — sensibiliteChaleur ne documente que les cas non
  // brachycéphales (ex. Husky Sibérien), pour éviter de renseigner deux fois
  // la même information sur les races déjà marquées brachycephale.
  if (p.brachycephale || p.sensibiliteChaleur) {
    notes.push(
      "Sensible aux fortes chaleurs : évitez les sorties ou efforts aux heures chaudes, veillez à un accès permanent à l'eau et à l'ombre."
    );
  }
  if (p.sensibiliteFroid) {
    notes.push("Sensible au froid : un manteau ou un intérieur bien chauffé en hiver n'est pas un luxe pour cette race.");
  }
  return notes;
}

// Départage des races à score égal. Sans ça, c'est l'ordre du catalogue
// (alphabétique) qui tranche, et les mêmes races sortent toujours.
// 1. `ecart` : distance entre le besoin de la race et ce que le visiteur peut
//    offrir (plus petit = mieux), quand l'outil sait le mesurer.
// 2. À égalité parfaite, un ordre dérivé des réponses et du slug : stable pour
//    des réponses identiques, mais qui ne favorise aucune race d'un profil à
//    l'autre.
export function departager(slugA: string, slugB: string, reponses: object, ecartA = 0, ecartB = 0): number {
  if (ecartA !== ecartB) return ecartA - ecartB;
  const cle = Object.values(reponses).join('|');
  return empreinte(`${cle}|${slugA}`) - empreinte(`${cle}|${slugB}`);
}

// FNV-1a 32 bits, suivi d'un brassage final (celui de MurmurHash3) pour que
// deux clés proches ne donnent pas des ordres proches.
function empreinte(texte: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texte.length; i++) {
    h = Math.imul(h ^ texte.charCodeAt(i), 0x01000193);
  }
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
