/** Format des aperçus de partage (1200×630), sans jamais agrandir une photo plus petite. */
export function dimensionsPartage(largeur: number, hauteur: number) {
  const width = Math.floor(Math.min(1200, largeur, (hauteur * 1200) / 630));
  return { width, height: Math.round((width * 630) / 1200) };
}

/**
 * Réduit un texte éditorial (souvent pensé pour l'intro de page, jusqu'à
 * 200 caractères) à une longueur adaptée à une balise meta description
 * (~155 caractères avant troncature Google) — sans jamais couper au milieu
 * d'un mot, et en préférant couper en fin de phrase quand c'est possible — mais seulement
 * si la phrase remplit au moins ~65 % de la place : une description de
 * 80 caractères gaspille l'espace d'affichage, mieux vaut alors enchaîner
 * sur la phrase suivante, quitte à finir par « … ».
 */
export function tronquerPourMeta(texte: string, max = 155): string {
  if (texte.length <= max) return texte;

  const zone = texte.slice(0, max);
  const dernierPoint = Math.max(zone.lastIndexOf('. '), zone.lastIndexOf(' — '));
  if (dernierPoint > max * 0.65) {
    return zone.slice(0, dernierPoint + 1).trim();
  }

  const dernierEspace = zone.lastIndexOf(' ');
  return `${zone.slice(0, dernierEspace)}…`;
}
