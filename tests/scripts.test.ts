import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

// Les deux scripts travaillent sur le dossier courant : chaque essai leur donne
// un faux projet dans un dossier temporaire.
const dossiers: string[] = [];
afterEach(() => dossiers.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

function projet(fichiers: Record<string, string>) {
  const racine = mkdtempSync(path.join(tmpdir(), 'boussole-'));
  dossiers.push(racine);
  for (const [nom, contenu] of Object.entries(fichiers)) {
    mkdirSync(path.dirname(path.join(racine, nom)), { recursive: true });
    writeFileSync(path.join(racine, nom), contenu);
  }
  return racine;
}

const lancer = (script: string, racine: string) =>
  spawnSync(process.execPath, [path.resolve('scripts', script)], { cwd: racine, encoding: 'utf8' });

describe('publication des guides', () => {
  const guide = (slug: string, datePublicationPrevue: string, statut = 'rédigé, prêt') => ({ slug, datePublicationPrevue, statut, semaine: 1, sujet: slug });
  const plan = (calendrier: object[]) => `# Plan\n\n**Statut : ancien**\n\n\`\`\`json\n${JSON.stringify(calendrier, null, 2)}\n\`\`\`\n`;
  const brouillon = (slug: string) => `src/content/guides/${slug}.mdx.draft`;
  const publie = (racine: string, slug: string) => existsSync(path.join(racine, `src/content/guides/${slug}.mdx`));
  const lirePlan = (racine: string) => readFileSync(path.join(racine, 'SEO_GUIDES_PLAN.md'), 'utf8');

  it('ne touche à rien quand aucun guide n’est dû', () => {
    const contenu = plan([guide('futur', '2999-01-01'), guide('ancien', '2020-01-01', 'publié')]);
    const racine = projet({ 'SEO_GUIDES_PLAN.md': contenu, [brouillon('futur')]: 'x' });
    expect(lancer('publish-next-guide.mjs', racine).status).toBe(0);
    expect(publie(racine, 'futur')).toBe(false);
    expect(lirePlan(racine)).toBe(contenu);
  });

  it('publie les deux plus anciens en cas de retard et compte le bon total', () => {
    const racine = projet({
      'SEO_GUIDES_PLAN.md': plan([guide('c', '2020-03-01'), guide('a', '2020-01-01'), guide('b', '2020-02-01')]),
      [brouillon('a')]: 'x',
      [brouillon('b')]: 'x',
      [brouillon('c')]: 'x',
    });
    expect(lancer('publish-next-guide.mjs', racine).status).toBe(0);
    expect(['a', 'b', 'c'].map((s) => publie(racine, s))).toEqual([true, true, false]);
    expect(lirePlan(racine)).toContain('**Statut : 2/3 publiés');
  });

  it('s’arrête sans rien publier si un brouillon manque', () => {
    const racine = projet({ 'SEO_GUIDES_PLAN.md': plan([guide('a', '2020-01-01'), guide('b', '2020-02-01')]), [brouillon('a')]: 'x' });
    expect(lancer('publish-next-guide.mjs', racine).status).toBe(1);
    expect(publie(racine, 'a')).toBe(false);
  });
});

describe('audit des liens internes', () => {
  const page = (...liens: string[]) => liens.map((l) => `<a href="${l}">x</a>`).join('');

  it('réussit quand tous les liens internes mènent à une page', () => {
    const racine = projet({
      'dist/index.html': page('/guides/', '/guides/#ancre', 'https://exemple.test/absente/', '//exemple.test/absente'),
      'dist/guides/index.html': page('/'),
    });
    expect(lancer('audit-internal-links.mjs', racine).status).toBe(0);
  });

  it('échoue et nomme le lien cassé', () => {
    const racine = projet({ 'dist/index.html': page('/absente/') });
    const resultat = lancer('audit-internal-links.mjs', racine);
    expect(resultat.status).toBe(1);
    expect(resultat.stdout).toContain('/index.html -> /absente/');
  });
});
