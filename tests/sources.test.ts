import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

// Même règle que Sources.astro : l'adresse, entre parenthèses, termine la ligne.
const LIEN = /^.*?\S\s*\((https:\/\/[^\s]+)\)$/;

const pages = ['guides', 'chiens', 'chats'].flatMap((dossier) =>
  readdirSync(`src/content/${dossier}`).map((fichier) => {
    const entete = readFileSync(`src/content/${dossier}/${fichier}`, 'utf8').split('\n---')[0];
    return [`${dossier}/${fichier.replace('.mdx', '')}`, parse(entete).sources as string[]] as const;
  })
);

describe('sources affichées sous les pages', () => {
  it.each(pages)('%s', (_page, sources) => {
    for (const source of sources) {
      // Une adresse mal placée s'afficherait en texte brut, sans lien.
      if (source.includes('http')) expect(source).toMatch(LIEN);
      expect(source).not.toMatch(/à compléter|TODO|\?\?\?/i);
    }
    const adresses = sources.map((s) => s.match(LIEN)?.[1]).filter(Boolean);
    expect(new Set(adresses).size).toBe(adresses.length);
  });
});
