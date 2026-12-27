// Réponse courte affichée en tête des guides qui posent la question « quelle
// race ? » : une phrase autonome, avec les noms, qu'un moteur de réponse peut
// citer telle quelle. Les noms viennent des fiches ; les listes et les chiffres
// aussi dès qu'un champ de la fiche permet de les calculer. Ce qui n'est écrit
// qu'en toutes lettres dans les fiches est vérifié par tests/reponses-guides.test.ts.

export interface Fiche {
  slug: string;
  espece: 'chien' | 'chat';
  data: {
    nom: string;
    niveauActivite: 'faible' | 'modere' | 'eleve' | 'tres_eleve';
    aboiement?: 'rare' | 'occasionnel' | 'frequent';
    adapteAppartement: boolean;
    adapteEnfants: boolean;
    esperanceDeVie: { min: number; max: number };
    predispositions?: { brachycephale?: boolean; intoleranceSolitude?: boolean };
    budget: { coutMensuelMin: number; coutMensuelMax: number };
  };
}

export type Morceau = string | { href: string; nom: string };

const ACTIVITE = { faible: 'faible', modere: 'modérée', eleve: 'élevée', tres_eleve: 'très élevée' };

const lien = (f: Fiche): Morceau => ({ href: `/${f.espece}s/races/${f.slug}/`, nom: f.data.nom });

/** « A, B et C », avec un complément facultatif après chaque nom. */
function liste(fiches: Fiche[], detail?: (f: Fiche) => string): Morceau[] {
  return fiches.flatMap((f, i) => [
    i === 0 ? '' : i === fiches.length - 1 ? ' et ' : ', ',
    lien(f),
    detail ? ` (${detail(f)})` : '',
  ]);
}

function catalogue(fiches: Fiche[]) {
  const triees = [...fiches].sort((a, b) => a.data.nom.localeCompare(b.data.nom, 'fr'));
  return {
    chiens: triees.filter((f) => f.espece === 'chien'),
    chats: triees.filter((f) => f.espece === 'chat'),
    race(espece: Fiche['espece'], slug: string): Fiche {
      const fiche = triees.find((f) => f.espece === espece && f.slug === slug);
      // Mieux vaut un build en échec qu'une réponse amputée d'un nom.
      if (!fiche) throw new Error(`Réponse courte : fiche ${espece} « ${slug} » introuvable`);
      return fiche;
    },
  };
}

type Catalogue = ReturnType<typeof catalogue>;

const ans = (f: Fiche) => `${f.data.esperanceDeVie.min} à ${f.data.esperanceDeVie.max} ans`;
const euros = (f: Fiche) => `${f.data.budget.coutMensuelMin}–${f.data.budget.coutMensuelMax} €`;

/** Les fiches à égalité avec la n-ième meilleure valeur ou au-dessus. */
function enTete(fiches: Fiche[], valeur: (f: Fiche) => number, n: number) {
  const seuil = fiches.map(valeur).sort((a, b) => b - a)[n - 1];
  return fiches.filter((f) => valeur(f) >= seuil).sort((a, b) => valeur(b) - valeur(a));
}

const milieuDeVie = (f: Fiche) => (f.data.esperanceDeVie.min + f.data.esperanceDeVie.max) / 2;
// Même ordre que le classement du guide : milieu de fourchette, puis valeur haute.
const rangBudget = (f: Fiche) =>
  (f.data.budget.coutMensuelMin + f.data.budget.coutMensuelMax) * 1000 + f.data.budget.coutMensuelMax;

export const REPONSES: Record<string, (c: Catalogue) => Morceau[]> = {
  'chien-seul-toute-la-journee-quelles-races': (c) => {
    const chiens = c.chiens.filter((f) => f.data.predispositions?.intoleranceSolitude);
    const chats = c.chats.filter((f) => f.data.predispositions?.intoleranceSolitude);
    return [
      `Nos fiches signalent une intolérance à la solitude chez ${chiens.length} races de chien : `,
      ...liste(chiens),
      `. Chez le chat, elles sont ${chats.length} : `,
      ...liste(chats),
      '.',
    ];
  },

  'classement-races-par-budget-mensuel': (c) => {
    const extremes = (fiches: Fiche[]) => {
      const rangs = fiches.map(rangBudget);
      return {
        bas: fiches.filter((f) => rangBudget(f) === Math.min(...rangs)),
        haut: fiches.filter((f) => rangBudget(f) === Math.max(...rangs)),
      };
    };
    const chiens = extremes(c.chiens);
    const chats = extremes(c.chats);
    return [
      `Budget mensuel chez le chien : de ${euros(chiens.bas[0])} (`,
      ...liste(chiens.bas),
      `) à ${euros(chiens.haut[0])} (`,
      ...liste(chiens.haut),
      `). Chez le chat : de ${euros(chats.bas[0])} (`,
      ...liste(chats.bas),
      `) à ${euros(chats.haut[0])} (`,
      ...liste(chats.haut),
      ').',
    ];
  },

  'maladies-hereditaires-par-race-de-chien': (c) => [
    'Trois exemples détaillés ici : ',
    lien(c.race('chien', 'bouledogue-francais')),
    ' (syndrome respiratoire obstructif), ',
    lien(c.race('chien', 'berger-allemand')),
    ' (dysplasie de la hanche et du coude) et ',
    lien(c.race('chien', 'cavalier-king-charles')),
    ' (maladie valvulaire mitrale). Demandez les dépistages des parents avant d’adopter.',
  ],

  'quelle-race-de-chien-pour-appartement': (c) => {
    const adaptes = c.chiens.filter((f) => f.data.adapteAppartement);
    const calmes = adaptes.filter((f) => f.data.niveauActivite === 'faible');
    const museauxCourts = calmes.filter((f) => f.data.predispositions?.brachycephale);
    return [
      `${adaptes.length} races de chien sont jugées adaptées à l’appartement sur nos fiches. Les moins actives : `,
      ...liste(calmes),
      `. Attention à la chaleur : ${museauxCourts.length} d’entre elles ont le museau court.`,
    ];
  },

  'quelle-race-de-chien-pour-un-premier-chien': (c) => [
    'Ce guide retient trois races qui pardonnent les erreurs de débutant : ',
    ...liste(
      ['labrador', 'golden-retriever', 'cavalier-king-charles'].map((slug) => c.race('chien', slug)),
      (f) => `activité ${ACTIVITE[f.data.niveauActivite]}${f.data.adapteAppartement ? ', adapté à l’appartement' : ''}`
    ),
    '.',
  ],

  'quelle-race-vit-le-plus-longtemps': (c) => {
    const chiens = enTete(c.chiens, milieuDeVie, 2);
    const record = enTete(c.chiens, (f) => f.data.esperanceDeVie.max, 1);
    return [
      'Chiens aux fourchettes les plus hautes : ',
      ...liste(chiens, ans),
      '. Maximum le plus élevé : ',
      ...liste(record, ans),
      '. Chez le chat : ',
      ...liste(enTete(c.chats, milieuDeVie, 2), ans),
      '.',
    ];
  },

  'race-de-chat-independante': (c) => [
    'Pour un foyer souvent absent, ce guide retient : ',
    ...liste([c.race('chat', 'chartreux'), c.race('chat', 'american-shorthair')]),
    '. À éviter : l’',
    lien(c.race('chat', 'abyssin')),
    ', dont la fiche signale une intolérance à la solitude.',
  ],

  'race-de-chat-la-plus-affectueuse': (c) => [
    'Cela dépend de l’affection recherchée : ',
    lien(c.race('chat', 'ragdoll')),
    ' pour le contact physique, ',
    lien(c.race('chat', 'siamois')),
    ' pour les échanges vocaux, ',
    lien(c.race('chat', 'sacre-de-birmanie')),
    ' pour un attachement plus discret.',
  ],

  'race-de-chat-pour-appartement-sans-exterieur': (c) => [
    'Ce guide retient : ',
    ...liste(
      ['british-shorthair', 'chartreux', 'persan'].map((slug) => c.race('chat', slug)),
      (f) => `activité ${ACTIVITE[f.data.niveauActivite]}`
    ),
    '. Surveillez le poids du British Shorthair ; chez le Persan, pensez au dépistage de la polykystose rénale.',
  ],

  'race-de-chat-qui-s-entend-avec-un-chien': (c) => [
    'Aucune race n’est garantie compatible. Les plus citées ici : ',
    lien(c.race('chat', 'maine-coon')),
    ' (sociable y compris avec les chiens, selon sa fiche), ',
    lien(c.race('chat', 'ragdoll')),
    ' et ',
    lien(c.race('chat', 'europeen')),
    '. La présentation doit rester progressive.',
  ],

  'race-de-chien-de-garde-mythe-realite': (c) => [
    'Trois races citées : ',
    lien(c.race('chien', 'berger-allemand')),
    ', ',
    lien(c.race('chien', 'rottweiler')),
    ' (chien de catégorie 2, avec des obligations légales) et ',
    lien(c.race('chien', 'malinois')),
    '. Aucune n’est conseillée comme premier chien.',
  ],

  'race-de-chien-hypoallergenique': (c) => [
    'Aucun chien n’est réellement hypoallergénique. ',
    ...liste(['caniche', 'bichon-frise', 'shih-tzu', 'yorkshire-terrier'].map((slug) => c.race('chien', slug))),
    ' sont souvent cités parce qu’ils perdent peu de poils visibles, sans garantie sur les allergènes.',
  ],

  'race-de-chien-pour-une-vie-calme': (c) => {
    const calmes = c.chiens.filter((f) => f.data.niveauActivite === 'faible');
    return [
      `Les ${calmes.length} races classées en activité faible : `,
      ...liste(calmes),
      '. Ce guide détaille aussi deux races d’activité modérée : ',
      ...liste([c.race('chien', 'cavalier-king-charles'), c.race('chien', 'bouledogue-francais')]),
      '. Par forte chaleur, prudence avec les museaux courts.',
    ];
  },

  'race-de-chien-qui-perd-le-moins-de-poils': (c) => [
    'Sans mue saisonnière ou presque : ',
    ...liste([c.race('chien', 'caniche'), c.race('chien', 'yorkshire-terrier')]),
    ', au prix d’un toilettage régulier. Le ',
    lien(c.race('chien', 'basenji')),
    ', sans sous-poil épais, perd peu avec un entretien plus léger.',
  ],

  'races-compatibles-avec-enfants': (c) => {
    const non = [...c.chiens, ...c.chats].filter((f) => !f.data.adapteEnfants);
    return [
      `${non.length} fiches répondent « Non » à la compatibilité avec les jeunes enfants : `,
      ...liste(non),
      '. Parmi les profils les plus simples cités ici : ',
      ...liste([
        c.race('chien', 'cavalier-king-charles'),
        c.race('chat', 'ragdoll'),
        c.race('chat', 'europeen'),
        c.race('chat', 'sacre-de-birmanie'),
      ]),
      '. Dans tous les cas, supervisez les contacts avec les jeunes enfants.',
    ];
  },

  'races-de-chien-brachycephales-chaleur-precautions': (c) => {
    const chiens = c.chiens.filter((f) => f.data.predispositions?.brachycephale);
    const chats = c.chats.filter((f) => f.data.predispositions?.brachycephale);
    return [
      `Nos fiches signalent comme brachycéphales ${chiens.length} races de chien : `,
      ...liste(chiens),
      `. Et ${chats.length} races de chat : `,
      ...liste(chats),
      '.',
    ];
  },

  'races-de-chien-qui-n-aboient-pas': (c) => {
    const rares = c.chiens.filter((f) => f.data.aboiement === 'rare');
    return [
      `Aucun chien n’est silencieux. Nos fiches classent ${rares.length} races « rare » pour l’aboiement : `,
      ...liste(rares),
      '. Attention : le ',
      lien(c.race('chien', 'husky-siberien')),
      ' n’aboie presque jamais, mais il hurle.',
    ];
  },

  'temps-de-sortie-par-jour-selon-la-race-de-chien': (c) => {
    const r = (slug: string) => lien(c.race('chien', slug));
    return [
      'Durée minimale d’activité par jour, pour les 9 fiches qui la chiffrent. ',
      r('labrador'), ' et ', r('cocker-spaniel'), ' : 45 min à 1 h. ',
      r('golden-retriever'), ' : 1 h. ',
      r('berger-allemand'), ' : 1 h à 1 h 30. ',
      r('malinois'), ' et ', r('jack-russell-terrier'), ' : 1 à 2 h. ',
      r('berger-australien'), ' : 1 h 30 à 2 h. ',
      r('border-collie'), ' : au moins 2 h. ',
      r('springer-anglais'), ' : plus de 2 h.',
    ];
  },
};

export function reponseDuGuide(slug: string, fiches: Fiche[]): Morceau[] | null {
  return REPONSES[slug]?.(catalogue(fiches)) ?? null;
}

export const enTexte = (morceaux: Morceau[]) => morceaux.map((m) => (typeof m === 'string' ? m : m.nom)).join('');
