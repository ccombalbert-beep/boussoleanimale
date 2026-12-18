// Prix d'achat affiché en palier d'ordre de grandeur, jamais en montant précis :
// il n'existe pas de barème officiel du prix des animaux de race, et les montants
// des fiches sont une estimation éditoriale (décembre 2026), pas un relevé sourcé.
// Les valeurs numériques restent dans le frontmatter pour le scoring (comparateur,
// quiz, diagnostic) ; seul l'affichage passe par cette fonction.
//
// Règle : le palier est celui du milieu de la fourchette. Quand la fourchette est
// très large (rapport max/min d'au moins 2,5) ou démarre à 0, on affiche l'étendue
// des paliers couverts plutôt qu'un seul palier trompeur.

const SEUILS = [700, 1200, 1800, 2500] as const;
const RAPPORT_LARGE = 2.5;

const format = (n: number) => n.toLocaleString('fr-FR').replace(/[  ]/g, ' ');

function palier(valeur: number): number {
  const i = SEUILS.findIndex((s) => valeur < s);
  return i === -1 ? SEUILS.length : i;
}

function libelle(i: number): string {
  if (i === 0) return `moins de ${format(SEUILS[0])} €`;
  if (i === SEUILS.length) return `plus de ${format(SEUILS[SEUILS.length - 1])} €`;
  return `${format(SEUILS[i - 1])} à ${format(SEUILS[i])} €`;
}

export function palierPrixAchat(min: number, max: number): string {
  const large = min === 0 || max / min >= RAPPORT_LARGE;
  if (!large) return libelle(palier((min + max) / 2));
  const bas = palier(min);
  const haut = palier(max);
  if (bas === haut) return libelle(bas);
  // Une fourchette qui couvre le premier et le dernier palier n'a plus de
  // borne chiffrée de part et d'autre : on affiche les deux extrémités.
  if (bas === 0 && haut === SEUILS.length) return `${libelle(0)} à ${libelle(SEUILS.length)}`;
  if (bas === 0) return `moins de ${format(SEUILS[haut])} €`;
  if (haut === SEUILS.length) return `plus de ${format(SEUILS[bas - 1])} €`;
  return `${format(SEUILS[bas - 1])} à ${format(SEUILS[haut])} €`;
}
