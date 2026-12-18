import type { RaceDiagnosticItem } from '../src/lib/scoringDiagnostic';
import type { RaceQuizItem } from '../src/lib/scoringQuiz';

// Races fictives choisies pour couvrir chaque branche du scoring : les trois
// gabarits, les quatre niveaux d'activité et chaque prédisposition santé.
// Volontairement indépendantes du catalogue réel pour que les tests ne
// bougent pas quand une fiche est éditée.
export const racesDiagnostic: RaceDiagnosticItem[] = [
  { slug: 'petit-calme', nom: 'Petit calme', resume: '', espece: 'chien', niveauActivite: 'faible', adapteAppartement: true, poidsMin: 3, poidsMax: 5, coutMensuelMin: 40, coutMensuelMax: 60, brachycephale: true, risqueSurpoids: true, intoleranceSolitude: true },
  { slug: 'petit-actif', nom: 'Petit actif', resume: '', espece: 'chien', niveauActivite: 'eleve', adapteAppartement: false, poidsMin: 6, poidsMax: 10, coutMensuelMin: 60, coutMensuelMax: 90, risqueArticulaireOuDorsal: true },
  { slug: 'moyen-modere', nom: 'Moyen modéré', resume: '', espece: 'chien', niveauActivite: 'modere', adapteAppartement: true, poidsMin: 12, poidsMax: 22, coutMensuelMin: 80, coutMensuelMax: 110, sensibiliteFroid: true },
  { slug: 'grand-tres-actif', nom: 'Grand très actif', resume: '', espece: 'chien', niveauActivite: 'tres_eleve', adapteAppartement: false, poidsMin: 25, poidsMax: 35, coutMensuelMin: 120, coutMensuelMax: 180, sensibiliteChaleur: true },
  { slug: 'geant-calme', nom: 'Géant calme', resume: '', espece: 'chien', niveauActivite: 'faible', adapteAppartement: true, poidsMin: 45, poidsMax: 70, coutMensuelMin: 150, coutMensuelMax: 220 },
  { slug: 'chat-calme', nom: 'Chat calme', resume: '', espece: 'chat', niveauActivite: 'faible', adapteAppartement: true, poidsMin: 3, poidsMax: 5, coutMensuelMin: 30, coutMensuelMax: 50, intoleranceSolitude: true },
  { slug: 'chat-tres-actif', nom: 'Chat très actif', resume: '', espece: 'chat', niveauActivite: 'tres_eleve', adapteAppartement: false, poidsMin: 4, poidsMax: 7, coutMensuelMin: 60, coutMensuelMax: 80 },
  { slug: 'chat-modere', nom: 'Chat modéré', resume: '', espece: 'chat', niveauActivite: 'eleve', adapteAppartement: true, poidsMin: 4, poidsMax: 6, coutMensuelMin: 40, coutMensuelMax: 70 },
];

export const racesQuiz: RaceQuizItem[] = racesDiagnostic
  .filter((r) => r.espece === 'chien')
  .map((r, i) => ({
    slug: r.slug,
    nom: r.nom,
    resume: r.resume,
    niveauActivite: r.niveauActivite,
    adapteAppartement: r.adapteAppartement,
    adapteEnfants: i % 2 === 0,
    aboiement: (['rare', 'occasionnel', 'frequent', undefined, 'rare'] as const)[i],
    poidsMin: r.poidsMin,
    poidsMax: r.poidsMax,
    coutMensuelMin: r.coutMensuelMin,
    coutMensuelMax: r.coutMensuelMax,
  }));

// Produit cartésien de listes de valeurs : sert à balayer toutes les
// combinaisons de réponses possibles.
export function combinaisons<T extends Record<string, readonly unknown[]>>(
  axes: T,
): { [K in keyof T]: T[K][number] }[] {
  let acc: Record<string, unknown>[] = [{}];
  for (const [cle, valeurs] of Object.entries(axes)) {
    acc = acc.flatMap((base) => valeurs.map((v) => ({ ...base, [cle]: v })));
  }
  return acc as { [K in keyof T]: T[K][number] }[];
}
