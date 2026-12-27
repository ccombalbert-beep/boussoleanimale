import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DESCRIPTIONS_COURTES } from '../src/lib/descriptions';
import { dimensionsPartage, tronquerPourMeta } from '../src/lib/seo';

const resume = (chemin: string) => {
  const [, dossier, slug] = chemin.match(/^\/(chiens|chats|guides)\/(?:races\/)?([^/]+)\/$/)!;
  return readFileSync(`src/content/${dossier}/${slug}.mdx`, 'utf8').match(/^resume: (.*)$/m)![1];
};

describe('descriptions courtes', () => {
  it.each(Object.entries(DESCRIPTIONS_COURTES))('%s', (chemin, texte) => {
    // La page existe, le texte tient dans la balise sans être coupé…
    const source = resume(chemin);
    expect(texte.length).toBeGreaterThanOrEqual(100);
    expect(tronquerPourMeta(texte)).toBe(texte);
    // …et aucun chiffre ne s'écarte de ceux du résumé.
    for (const nombre of texte.match(/\d+/g) ?? []) expect(source.match(/\d+/g)).toContain(nombre);
  });
});

describe('format des aperçus de partage', () => {
  it.each([
    [4000, 3000, 1200, 630],
    [1024, 768, 1024, 538],
    [738, 573, 738, 387],
    [1600, 500, 952, 500],
  ])('photo %i×%i', (largeur, hauteur, width, height) => {
    expect(dimensionsPartage(largeur, hauteur)).toEqual({ width, height });
  });
});
