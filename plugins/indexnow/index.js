// Extension de build Netlify. Elle ne fait jamais échouer une mise en ligne.
import { readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pagesModifiees, signaler } from './indexnow.js';

// Les deux étapes ne partagent pas forcément la même mémoire : la liste passe
// par un fichier.
const LISTE = path.join(tmpdir(), 'indexnow-adresses.json');
const enProduction = () => process.env.CONTEXT === 'production';

// Avant la mise en ligne : le site en ligne est encore l'ancien, on compare.
/** @param {{ constants: { PUBLISH_DIR: string } }} netlify */
export const onPostBuild = async ({ constants }) => {
  if (!enProduction()) return console.log('IndexNow : hors production, rien à comparer.');
  try {
    await rm(LISTE, { force: true });
    const { modifiees, illisibles } = await pagesModifiees(constants.PUBLISH_DIR);
    await writeFile(LISTE, JSON.stringify(modifiees));
    console.log(`IndexNow : ${modifiees.length} page(s) modifiée(s), ${illisibles} illisible(s).`);
  } catch (erreur) {
    console.warn(`IndexNow : comparaison impossible (${erreur}).`);
  }
};

// Après la mise en ligne : les nouvelles pages sont visibles, on les signale.
export const onSuccess = async () => {
  if (!enProduction()) return;
  try {
    const adresses = JSON.parse(await readFile(LISTE, 'utf8'));
    if (!adresses.length) return console.log('IndexNow : rien à signaler.');
    console.log(`IndexNow : ${adresses.length} adresse(s) envoyée(s), réponse ${await signaler(adresses)}.`);
  } catch (erreur) {
    console.warn(`IndexNow : envoi impossible (${erreur}).`);
  }
};
