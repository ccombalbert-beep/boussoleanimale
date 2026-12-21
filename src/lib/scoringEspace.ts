import { NIVEAU_ORDRE, SURFACE_RANG, TAILLE_ORDRE, tailleChien, type Espece, type NiveauActivite, type Surface } from './raceScoring';

export type Exterieur = 'aucun' | 'balcon' | 'jardin';
export type Etage = 'rdc_ascenseur' | 'sans_ascenseur';

// Données réelles issues des collections `chiens` et `chats` (voir la page
// qui rend ce composant) — même principe que QuizRace.tsx : le pool s'élargit
// automatiquement à chaque nouvelle fiche publiée, rien à toucher ici.
export interface RaceEspaceItem {
  slug: string;
  nom: string;
  resume: string;
  espece: Espece;
  niveauActivite: NiveauActivite;
  adapteAppartement: boolean;
  poidsMin: number;
  poidsMax: number;
  // Prédispositions santé pertinentes pour les escaliers répétés — voir
  // content.config.ts. Absentes = non documentées, jamais traitées comme un
  // "non" garanti.
  brachycephale?: boolean;
  risqueArticulaireOuDorsal?: boolean;
  // Alimentent des notes de vigilance santé non scorées — voir notesSante()
  // dans src/lib/raceScoring.ts.
  risqueSurpoids?: boolean;
  sensibiliteChaleur?: boolean;
  sensibiliteFroid?: boolean;
}

// Exportées pour être réutilisées telles quelles par le diagnostic unifié
// (DiagnosticUnifie.tsx), qui ajoute budget/présence/expérience à ces mêmes
// critères d'espace plutôt que de reécrire le scoring.
export interface Reponses {
  espece: Espece | null;
  surface: Surface | null;
  exterieur: Exterieur | null;
  etage: Etage | null;
}

export interface Resultat {
  race: RaceEspaceItem;
  score: number;
  raisons: { texte: string; positif: boolean }[];
}

// Scoring chien : croise le gabarit réel de la race (poids) et son niveau
// d'activité documenté avec la surface, l'accès à un extérieur et l'étage
// déclarés — pas juste "grand chien = besoin d'espace". Un grand chien à
// faible niveau d'activité et un petit chien très actif sont bien traités
// différemment (voir NIVEAU_ORDRE ci-dessous, indépendant du gabarit).
export function scoreChien(race: RaceEspaceItem, r: Reponses): Resultat {
  const raisons: Resultat['raisons'] = [];
  let score = 0;

  const taille = tailleChien(race.poidsMin, race.poidsMax);
  const surfaceRang = SURFACE_RANG[r.surface!];
  const rangRequis = taille === 'petit' ? 0 : taille === 'moyen' ? 1 : 2;
  const ecart = surfaceRang - rangRequis;

  if (taille === 'petit') {
    score += 3;
    raisons.push({ texte: 'Petit gabarit : s\'adapte à toutes les surfaces, y compris un studio.', positif: true });
  } else if (ecart >= 0) {
    score += 3;
    raisons.push({ texte: `Surface déclarée cohérente avec un chien de gabarit ${taille}.`, positif: true });
  } else {
    score += ecart * 2;
    raisons.push({ texte: `Gabarit ${taille} : la surface déclarée est un peu juste, ce chien a besoin de plus d'espace pour circuler et se poser confortablement.`, positif: false });
  }

  // Avec une grande surface et un jardin, le logement n'est plus un
  // appartement exigu : la réserve "appartement" ne s'applique pas.
  if (!race.adapteAppartement && !(surfaceRang >= 2 && r.exterieur === 'jardin')) {
    if (surfaceRang >= 2) {
      score -= 1;
      raisons.push({ texte: 'Cette race n\'est pas documentée comme spécialement adaptée à l\'appartement, même si la surface aide.', positif: false });
    } else {
      score -= 3;
      raisons.push({ texte: 'Cette race n\'est pas documentée comme adaptée à l\'appartement.', positif: false });
    }
  }

  const activite = NIVEAU_ORDRE[race.niveauActivite];
  if (r.exterieur === 'jardin') {
    score += 2;
    raisons.push({ texte: 'Un jardin couvre largement les besoins de dépense physique, quel que soit le niveau d\'activité de la race.', positif: true });
  } else if (r.exterieur === 'balcon') {
    if (activite <= 1) {
      score += 1;
      raisons.push({ texte: 'Niveau d\'activité modéré : un balcon en complément de sorties régulières suffit.', positif: true });
    } else {
      score -= 1;
      raisons.push({ texte: 'Niveau d\'activité élevé : un balcon ne remplace pas de vraies sorties actives quotidiennes.', positif: false });
    }
  } else {
    if (activite <= 1) {
      raisons.push({ texte: 'Pas d\'extérieur privé, mais un niveau d\'activité modéré reste gérable avec des sorties régulières.', positif: true });
    } else {
      score -= 2;
      raisons.push({ texte: 'Niveau d\'activité élevé sans extérieur privé : prévoyez plusieurs sorties longues et actives chaque jour pour éviter la frustration comportementale (destructions, aboiements, anxiété).', positif: false });
    }
  }

  // Les escaliers répétés ne sont pas qu'un enjeu de gabarit : la
  // brachycéphalie (effort respiratoire) et les prédispositions articulaires
  // ou dorsales (luxation de la rotule, hernie discale, hémivertèbres...)
  // documentées sur de petites races concernent tout autant, sinon plus, que
  // le seul grand gabarit.
  if (r.etage === 'sans_ascenseur') {
    const motifs: string[] = [];
    if (taille === 'grand') motifs.push('son grand gabarit');
    if (race.brachycephale) motifs.push('sa prédisposition respiratoire (brachycéphalie)');
    if (race.risqueArticulaireOuDorsal) motifs.push('sa prédisposition articulaire ou dorsale documentée sur sa fiche');

    if (motifs.length > 0) {
      score -= motifs.length;
      const liste = motifs.length === 1 ? motifs[0] : motifs.slice(0, -1).join(', ') + ' et ' + motifs[motifs.length - 1];
      raisons.push({
        texte: `Escaliers sans ascenseur : à anticiper avec ${liste} — les montées répétées sont une vraie sollicitation, pas un détail.`,
        positif: false,
      });
    }
  }

  return { race, score, raisons };
}

// Scoring chat : logique volontairement différente de celle du chien. Le
// poids n'est pas un indicateur pertinent du besoin d'espace, l'accès à un
// extérieur n'est pas un simple bonus (risque de chute ou de fugue à
// sécuriser) et l'aménagement vertical compte plus que la surface au sol.
export function scoreChat(race: RaceEspaceItem, r: Reponses): Resultat {
  const raisons: Resultat['raisons'] = [];
  let score = 0;

  if (race.adapteAppartement) {
    score += 3;
    raisons.push({ texte: 'Race documentée comme bien adaptée à la vie en appartement.', positif: true });
  } else {
    score -= 2;
    raisons.push({ texte: 'Cette race est plutôt documentée comme ayant besoin d\'accès à l\'extérieur — l\'appartement seul risque de ne pas suffire.', positif: false });
  }

  const activite = NIVEAU_ORDRE[race.niveauActivite];
  const surfaceRang = SURFACE_RANG[r.surface!];
  if (activite >= 2 && surfaceRang <= 0) {
    score -= 1;
    raisons.push({ texte: 'Niveau d\'activité élevé dans un espace réduit : prévoyez un vrai aménagement vertical (arbre à chat, étagères) pour compenser.', positif: false });
  } else if (activite >= 2) {
    score += 1;
    raisons.push({ texte: 'Niveau d\'activité élevé : un espace bien aménagé verticalement aide à canaliser l\'énergie.', positif: true });
  }

  if (r.exterieur === 'jardin' || r.exterieur === 'balcon') {
    raisons.push({ texte: 'Balcon ou jardin accessible : à sécuriser (filet de protection) avant d\'y laisser un chat seul, le risque de chute ou de fugue est réel, y compris chez un chat prudent.', positif: true });
  }

  return { race, score, raisons };
}

// Écart entre ce que la race demande et ce que le logement offre, utilisé
// seulement pour départager des scores égaux. Chien : gabarit + activité face
// à surface + extérieur. Chat : aucun écart, la surface au sol dit trop peu de
// son besoin (voir scoreChat) — seul l'ordre neutre de departager() joue.
export function ecartLogement(race: RaceEspaceItem, r: Reponses): number {
  if (race.espece === 'chat') return 0;
  const besoin = TAILLE_ORDRE[tailleChien(race.poidsMin, race.poidsMax)] + NIVEAU_ORDRE[race.niveauActivite];
  const offre = SURFACE_RANG[r.surface!] + (r.exterieur === 'jardin' ? 2 : r.exterieur === 'balcon' ? 1 : 0);
  return Math.abs(besoin - offre);
}
