/**
 * Éditeur et signataire du site. Source unique pour le pied de page des
 * fiches et des guides, le schema.org (Person) et la page /a-propos/ : le
 * nom doit rester identique aux mentions légales.
 */
export const AUTEUR = {
  nom: 'Corentin Combalbert',
  chemin: '/a-propos/',
} as const;

/** Schema.org Person de l'éditeur, relié à la page /a-propos/. */
export function auteurSchema(site: URL | string) {
  return {
    '@type': 'Person',
    name: AUTEUR.nom,
    url: new URL(AUTEUR.chemin, site).toString(),
  };
}
