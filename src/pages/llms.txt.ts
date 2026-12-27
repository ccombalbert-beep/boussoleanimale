import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { AUTEUR } from '../lib/auteur';

// llms.txt : index lisible par les assistants IA. Généré à partir des
// collections à chaque build, donc toujours aligné sur les pages publiées.
// Son effet sur les citations n'est pas démontré : c'est un complément peu
// coûteux, pas un levier SEO/GEO établi.
export const GET: APIRoute = async ({ site }) => {
  const url = (chemin: string) => new URL(chemin, site).toString();
  const [chiens, chats, guides] = await Promise.all([
    getCollection('chiens'),
    getCollection('chats'),
    getCollection('guides'),
  ]);
  const parNom = <T extends { data: { nom: string } }>(a: T, b: T) => a.data.nom.localeCompare(b.data.nom, 'fr');
  const parTitre = (a: { data: { titre: string } }, b: { data: { titre: string } }) =>
    a.data.titre.localeCompare(b.data.titre, 'fr');

  const lignes = [
    '# Boussole Animale',
    '',
    `> Guide indépendant en français sur les races de chiens et de chats : ${chiens.length} fiches de chiens et ${chats.length} fiches de chats avec sources citées, guides comparatifs et outils gratuits (quiz de race, calculateurs de budget et d'espace vital). Éditeur : ${AUTEUR.nom}, à titre non professionnel.`,
    '',
    'Chaque fiche indique sa date de mise à jour et ses sources. Les budgets sont des estimations éditoriales, pas des relevés sourcés ni des devis ; la méthode et ses limites sont décrites dans la page Méthodologie.',
    '',
    '## À savoir',
    '',
    `- [Méthodologie](${url('/methodologie/')}) : comment les fiches sont construites, sourcées et mises à jour`,
    `- [À propos](${url('/a-propos/')}) : qui édite le site`,
    '',
    '## Outils',
    '',
    `- [Quelle race me correspond](${url('/outils/quelle-race-me-correspond/')}) : quiz de compatibilité`,
    `- [Coût mensuel d'un chien](${url('/outils/cout-mensuel-chien/')}) : calculateur de budget`,
    `- [Coût mensuel d'un chat](${url('/outils/cout-mensuel-chat/')}) : calculateur de budget`,
    `- [Espace vital](${url('/outils/espace-vital/')}) : adéquation entre un logement et une race`,
    `- [Diagnostic](${url('/outils/diagnostic/')}) : diagnostic unifié`,
    `- [Âge chien et chat](${url('/outils/age-chien-chat/')}) : conversion en âge humain`,
    '',
    '## Guides',
    '',
    ...guides.sort(parTitre).map((g) => `- [${g.data.titre}](${url(`/guides/${g.id}/`)}) : ${g.data.resume}`),
    '',
    '## Fiches de chiens',
    '',
    ...chiens.sort(parNom).map((e) => `- [${e.data.nom}](${url(`/chiens/races/${e.id}/`)})`),
    '',
    '## Fiches de chats',
    '',
    ...chats.sort(parNom).map((e) => `- [${e.data.nom}](${url(`/chats/races/${e.id}/`)})`),
    '',
  ];

  return new Response(lignes.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
