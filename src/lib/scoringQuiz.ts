import { NIVEAU_ORDRE, TAILLE_ORDRE, tailleChien, BUDGET_ORDRE, budgetRace, type Aboiement, type Experience, type NiveauActivite, type TailleChien, type BudgetNiveau } from './raceScoring';

type Logement = 'appartement' | 'maison_jardin';
type Activite = 'faible' | 'modere' | 'eleve';
type ToleranceAboiement = 'faible' | 'peu_importe';
type Taille = TailleChien | 'peu_importe';
type Budget = BudgetNiveau | 'peu_importe';

export interface Reponses {
  logement: Logement | null;
  taille: Taille | null;
  activite: Activite | null;
  experience: Experience | null;
  budget: Budget | null;
  aboiement: ToleranceAboiement | null;
  enfants: boolean | null;
}

// Données réelles issues du catalogue de fiches (voir la page qui rend ce
// composant : elle passe tout le contenu de la collection `chiens`, pas une
// sélection à la main) — le pool de races s'élargit donc automatiquement dès
// qu'une nouvelle fiche chien est publiée, sans code à toucher ici.
export interface RaceQuizItem {
  slug: string;
  nom: string;
  resume: string;
  niveauActivite: NiveauActivite;
  adapteAppartement: boolean;
  adapteEnfants: boolean;
  aboiement?: Aboiement;
  poidsMin: number;
  poidsMax: number;
  coutMensuelMin: number;
  coutMensuelMax: number;
}

// La réponse "eleve" du quiz ("plus d'1h30, activement") doit couvrir aussi
// bien les races 'eleve' que 'tres_eleve' du catalogue — d'où une cible à
// 2.5 plutôt que 2, à mi-chemin entre les deux niveaux réels.
const NIVEAU_CIBLE: Record<Activite, number> = { faible: 0, modere: 1, eleve: 2.5 };

interface Raison {
  texte: string;
  positif: boolean;
}

interface ScoreResultat {
  score: number;
  raisons: Raison[];
}

// Retourne le score ET les raisons qui l'expliquent — jusqu'ici le quiz
// calculait un score opaque sans jamais montrer sa logique à l'utilisateur,
// contrairement au calculateur d'espace vital et au diagnostic unifié.
// Corrigé suite à un audit de cohérence (15/09/2026) : un utilisateur
// répondant "appartement" pouvait se voir recommander une race à activité
// élevée (Cocker Spaniel, Caniche...) sans jamais voir l'avertissement que
// le guide "quelle race pour appartement" formule pourtant explicitement —
// l'appartement ne dispense jamais du besoin d'exercice quotidien réel.
export function scoreRace(race: RaceQuizItem, r: Reponses): ScoreResultat {
  const raisons: Raison[] = [];
  let score = 0;

  if (r.logement === 'appartement') {
    if (race.adapteAppartement) {
      score += 3;
      raisons.push({ texte: 'Race documentée comme adaptée à la vie en appartement.', positif: true });
    } else {
      score -= 6;
      raisons.push({ texte: 'Cette race n\'est pas documentée comme adaptée à l\'appartement.', positif: false });
    }
    if (race.niveauActivite === 'eleve' || race.niveauActivite === 'tres_eleve') {
      raisons.push({
        texte: 'Niveau d\'activité élevé : l\'appartement ne dispense pas de sorties quotidiennes réelles et actives.',
        positif: false,
      });
    }
  }
  if (r.logement === 'maison_jardin') {
    score += 3;
    raisons.push({ texte: 'Une maison avec jardin convient à tous les gabarits.', positif: true });
  }

  if (r.taille && r.taille !== 'peu_importe') {
    const taille = tailleChien(race.poidsMin, race.poidsMax);
    const distance = Math.abs(TAILLE_ORDRE[taille] - TAILLE_ORDRE[r.taille]);
    const gain = Math.max(0, 2 - distance);
    score += gain;
    if (distance === 0) {
      raisons.push({ texte: `Gabarit ${taille} : correspond à la taille recherchée.`, positif: true });
    } else if (gain === 0) {
      raisons.push({ texte: `Gabarit ${taille} : sensiblement différent de la taille recherchée.`, positif: false });
    }
  }

  if (r.activite) {
    const distance = Math.abs(NIVEAU_ORDRE[race.niveauActivite] - NIVEAU_CIBLE[r.activite]);
    const gain = Math.max(0, 3 - distance);
    score += gain;
    if (distance <= 0.5) {
      raisons.push({ texte: 'Niveau d\'activité cohérent avec le temps que vous pouvez y consacrer.', positif: true });
    } else if (gain === 0) {
      raisons.push({ texte: 'Niveau d\'activité nettement supérieur au temps que vous pouvez y consacrer.', positif: false });
    }
  }

  // Pas de champ "adapté débutant" dans les fiches (ce serait un jugement
  // trop tranché pour figurer dans une fiche factuelle) — heuristique
  // éditoriale assumée : un niveau d'activité très élevé demande une
  // expérience réelle d'éducation canine, le reste convient à un débutant.
  if (r.experience === 'debutant' && race.niveauActivite === 'tres_eleve') {
    score -= 3;
    raisons.push({
      texte: 'Niveau d\'activité très élevé : demande une vraie expérience d\'éducation, moins recommandé pour une première adoption.',
      positif: false,
    });
  }

  if (r.budget && r.budget !== 'peu_importe') {
    const niveauRace = budgetRace(race.coutMensuelMin, race.coutMensuelMax);
    const distance = Math.abs(BUDGET_ORDRE[niveauRace] - BUDGET_ORDRE[r.budget]);
    const gain = Math.max(0, 2 - distance);
    score += gain;
    if (distance === 0) {
      raisons.push({ texte: `Budget mensuel réel (${race.coutMensuelMin}-${race.coutMensuelMax} €) cohérent avec votre enveloppe.`, positif: true });
    } else if (gain === 0) {
      raisons.push({ texte: `Budget mensuel réel (${race.coutMensuelMin}-${race.coutMensuelMax} €) au-delà de votre enveloppe visée.`, positif: false });
    }
  }

  if (r.aboiement === 'faible' && race.aboiement) {
    if (race.aboiement === 'rare') {
      score += 1.5;
      raisons.push({ texte: 'Aboiement rare, documenté sur la fiche.', positif: true });
    } else if (race.aboiement === 'occasionnel') {
      score += 0.5;
      raisons.push({ texte: 'Aboiement occasionnel : à garder en tête.', positif: true });
    } else {
      score -= 1.5;
      raisons.push({ texte: 'Aboiement fréquent documenté : à anticiper si la tranquillité du voisinage compte pour vous.', positif: false });
    }
  }

  if (r.enfants === true) {
    // Critère quasi-éliminatoire plutôt que simple bonus : avec de jeunes
    // enfants, une race non recommandée ne doit pas remonter dans le
    // classement.
    if (race.adapteEnfants) {
      score += 1;
      raisons.push({ texte: 'Race documentée comme compatible avec de jeunes enfants.', positif: true });
    } else {
      score -= 10;
      raisons.push({ texte: 'Cette race n\'est pas recommandée avec de jeunes enfants en bas âge.', positif: false });
    }
  }

  return { score, raisons };
}
