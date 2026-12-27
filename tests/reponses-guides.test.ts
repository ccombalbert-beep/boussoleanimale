import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { enTexte, REPONSES, reponseDuGuide, type Fiche } from '../src/lib/reponses-guides';

const entete = (chemin: string) => readFileSync(chemin, 'utf8').split('\n---')[0];
const slugs = (dossier: string) => readdirSync(`src/content/${dossier}`).map((f) => f.replace(/\.mdx$/, ''));

function fiche(espece: 'chien' | 'chat', slug: string): Fiche {
  const texte = entete(`src/content/${espece}s/${slug}.mdx`);
  const champ = (nom: string) => texte.match(new RegExp(`^ *${nom}: *"?([^"\\n]*?)"? *$`, 'm'))?.[1];
  const [, min, max] = texte.match(/^esperanceDeVie:\n +min: (\d+)\n +max: (\d+)/m)!;
  return {
    slug,
    espece,
    data: {
      nom: champ('nom')!,
      niveauActivite: champ('niveauActivite') as Fiche['data']['niveauActivite'],
      aboiement: champ('aboiement') as Fiche['data']['aboiement'],
      adapteAppartement: champ('adapteAppartement') === 'true',
      adapteEnfants: champ('adapteEnfants') === 'true',
      esperanceDeVie: { min: Number(min), max: Number(max) },
      predispositions: {
        brachycephale: champ('brachycephale') === 'true',
        intoleranceSolitude: champ('intoleranceSolitude') === 'true',
      },
      budget: { coutMensuelMin: Number(champ('coutMensuelMin')), coutMensuelMax: Number(champ('coutMensuelMax')) },
    },
  };
}

const fiches = [...slugs('chiens').map((s) => fiche('chien', s)), ...slugs('chats').map((s) => fiche('chat', s))];
const texte = (guide: string) => enTexte(reponseDuGuide(guide, fiches)!);

describe('réponse courte des guides', () => {
  it('existe pour chaque guide dont l’adresse parle de races, et pour eux seuls', () => {
    expect(Object.keys(REPONSES).sort()).toEqual(slugs('guides').filter((s) => s.includes('race')).sort());
  });

  it.each(Object.keys(REPONSES))('%s : courte, et chaque nom mène à une fiche', (guide) => {
    const morceaux = reponseDuGuide(guide, fiches)!;
    const liens = morceaux.filter((m) => typeof m !== 'string');
    expect(liens.length).toBeGreaterThan(1);
    for (const { href } of liens) {
      const [, dossier, slug] = href.match(/^\/(chiens|chats)\/races\/([^/]+)\/$/)!;
      expect(slugs(dossier)).toContain(slug);
    }
    expect(enTexte(morceaux).split(/\s+/).length).toBeLessThanOrEqual(75);
  });

  it('les comptes calculés rejoignent ceux des résumés', () => {
    expect(texte('races-de-chien-brachycephales-chaleur-precautions')).toMatch(/ 6 races de chien .* 3 races de chat /);
    expect(texte('quelle-race-de-chien-pour-appartement')).toMatch(/^20 races/);
  });

  // Ce qu'une réponse affirme sans champ dédié doit être écrit dans la fiche.
  it.each([
    ['chiens/bouledogue-francais', 'syndrome respiratoire obstructif'],
    ['chiens/berger-allemand', 'dysplasie de la hanche et du coude'],
    ['chiens/cavalier-king-charles', 'maladie valvulaire mitrale'],
    ['chiens/rottweiler', 'catégorie 2'],
    ['chiens/husky-siberien', 'hurle'],
    ['chiens/caniche', 'sans mue saisonnière'],
    ['chiens/yorkshire-terrier', 'sans sous-poil'],
    ['chiens/basenji', 'sans sous-poil épais'],
    ['chats/ragdoll', 'tolérant à la manipulation'],
    ['chats/siamois', 'vocal'],
    ['chats/sacre-de-birmanie', 's\'attache facilement'],
    ['chats/maine-coon', 'y compris avec les chiens'],
    ['chats/persan', 'polykystose rénale'],
    ['chats/british-shorthair', 'risqueSurpoids: true'],
    ['chats/abyssin', 'intoleranceSolitude: true'],
    ['chiens/labrador', '45 minutes à 1h'],
    ['chiens/cocker-spaniel', '45 minutes à 1h'],
    ['chiens/golden-retriever', 'au moins une heure'],
    ['chiens/berger-allemand', '1h à 1h30'],
    ['chiens/malinois', 'une à deux heures'],
    ['chiens/jack-russell-terrier', 'une à deux heures'],
    ['chiens/berger-australien', '1h30 à 2h'],
    ['chiens/border-collie', 'deux heures'],
    ['chiens/springer-anglais', 'plus de deux heures'],
  ])('%s dit bien « %s »', (chemin, preuve) => {
    expect(readFileSync(`src/content/${chemin}.mdx`, 'utf8')).toContain(preuve);
  });
});
