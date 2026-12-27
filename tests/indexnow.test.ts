import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { onPostBuild, onSuccess } from '../plugins/indexnow/index.js';
import { CLE, contenuComparable, pagesModifiees, signaler } from '../plugins/indexnow/indexnow.js';

const page = (titre: string, texte: string, script = 'a.js') =>
  `<html><head><title>${titre}</title><meta name="description" content="D"><script src="${script}"></script></head><body><p>${texte}</p><script>${script}</script></body></html>`;

const dossiers: string[] = [];
afterEach(() => {
  dossiers.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true }));
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('IndexNow', () => {
  it('ignore ce qui change à chaque build, pas le titre ni le texte', () => {
    expect(contenuComparable(page('T', 'bonjour', 'x.1.js'))).toBe(contenuComparable(page('T', 'bonjour', 'x.2.js')));
    expect(contenuComparable(page('T', 'bonjour'))).not.toBe(contenuComparable(page('T', 'bonsoir')));
    expect(contenuComparable(page('T', 'bonjour'))).not.toBe(contenuComparable(page('U', 'bonjour')));
  });

  it('ne retient que les pages modifiées ou nouvelles', async () => {
    const dist = mkdtempSync(path.join(tmpdir(), 'indexnow-'));
    dossiers.push(dist);
    const noms = ['identique', 'modifiee', 'nouvelle', 'panne', 'erreur'];
    const adresses = noms.map((n) => `https://boussoleanimale.fr/${n}/`);
    for (const nom of noms) {
      mkdirSync(path.join(dist, nom));
      writeFileSync(path.join(dist, nom, 'index.html'), page(nom, 'nouveau'));
    }
    writeFileSync(path.join(dist, 'sitemap-0.xml'), adresses.map((a) => `<loc>${a}</loc>`).join(''));

    const resultat = await pagesModifiees(dist, async (adresse) => {
      const nom = adresse.split('/').at(-2)!;
      if (nom === 'erreur') throw new Error('réseau');
      const status = nom === 'nouvelle' ? 404 : nom === 'panne' ? 500 : 200;
      return { status, ok: status === 200, text: async () => page(nom, nom === 'identique' ? 'nouveau' : 'ancien') };
    });

    expect(resultat).toEqual({ modifiees: [adresses[1], adresses[2]], illisibles: 2 });
  });

  it('envoie la liste avec la clé publiée à la racine du site', async () => {
    const envoyer = vi.fn(async (_url: string, _options: RequestInit) => ({ status: 200 }));
    await signaler(['https://boussoleanimale.fr/'], envoyer);

    expect(JSON.parse(envoyer.mock.calls[0][1].body as string)).toEqual({
      host: 'boussoleanimale.fr',
      key: CLE,
      keyLocation: `https://boussoleanimale.fr/${CLE}.txt`,
      urlList: ['https://boussoleanimale.fr/'],
    });
    expect(readFileSync(`public/${CLE}.txt`, 'utf8')).toBe(CLE);
  });

  it('ne touche au réseau ni sur un aperçu ni en local', async () => {
    const reseau = vi.fn();
    vi.stubGlobal('fetch', reseau);
    for (const contexte of ['deploy-preview', 'branch-deploy', '']) {
      vi.stubEnv('CONTEXT', contexte);
      await onPostBuild({ constants: { PUBLISH_DIR: 'dist' } });
      await onSuccess();
    }
    expect(reseau).not.toHaveBeenCalled();
  });
});
