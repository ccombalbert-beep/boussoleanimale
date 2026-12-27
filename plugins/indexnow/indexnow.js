// Signale à Bing et aux autres moteurs IndexNow les pages dont le contenu a
// changé. Protocole : https://www.indexnow.org/documentation
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const SITE = 'https://boussoleanimale.fr';
// Publique par conception : sa présence dans public/ prouve que le site est à nous.
export const CLE = 'ae8f7f1e33da9d317b48ba4398fbc479';

/**
 * Ce qu'un moteur lit : titre, description et texte visible. Les noms de
 * fichiers hachés, les scripts et les styles changent sans changer le contenu.
 * @param {string} html
 */
export function contenuComparable(html) {
  const titre = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '';
  const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1] ?? '';
  const corps = (html.match(/<body[\s\S]*<\/body>/i)?.[0] ?? '')
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return [titre, description, corps].join(' ').replace(/\s+/g, ' ').trim();
}

/**
 * Compare le site construit au site encore en ligne, page du sitemap par page.
 * Une page illisible en ligne n'est pas signalée.
 * @param {string} dossier
 * @param {(adresse: string, options?: RequestInit) => Promise<{ status: number, ok: boolean, text: () => Promise<string> }>} [lire]
 */
export async function pagesModifiees(dossier, lire = fetch) {
  const sitemap = await readFile(path.join(dossier, 'sitemap-0.xml'), 'utf8');
  const adresses = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  /** @type {string[]} */
  const modifiees = [];
  let illisibles = 0;

  for (let i = 0; i < adresses.length; i += 8) {
    await Promise.all(
      adresses.slice(i, i + 8).map(async (adresse) => {
        const fichier = path.join(dossier, decodeURIComponent(new URL(adresse).pathname), 'index.html');
        const nouvelle = contenuComparable(await readFile(fichier, 'utf8'));
        try {
          const reponse = await lire(adresse, { signal: AbortSignal.timeout(10_000) });
          if (reponse.status === 404) modifiees.push(adresse);
          else if (!reponse.ok) illisibles++;
          else if (contenuComparable(await reponse.text()) !== nouvelle) modifiees.push(adresse);
        } catch {
          illisibles++;
        }
      })
    );
  }
  return { modifiees: modifiees.sort(), illisibles };
}

/**
 * @param {string[]} adresses
 * @param {(url: string, options: RequestInit) => Promise<{ status: number }>} [envoyer]
 */
export async function signaler(adresses, envoyer = fetch) {
  const reponse = await envoyer('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: new URL(SITE).host,
      key: CLE,
      keyLocation: `${SITE}/${CLE}.txt`,
      urlList: adresses,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  return reponse.status;
}
