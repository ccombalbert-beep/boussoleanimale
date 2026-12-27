import { ACTIVITE_CIBLE, BUDGET_ORDRE, NIVEAU_ORDRE, budgetRace, departager, type Activite, type BudgetNiveau, type Espece, type Experience, type Surface } from './raceScoring';
import { scoreChien, scoreChat, ecartLogement, type RaceEspaceItem, type Exterieur, type Etage } from './scoringEspace';

// Diagnostic unifié : ajoute budget, présence quotidienne, activité et expérience aux
// critères d'espace déjà scorés par CalculateurEspaceVital.tsx (scoreChien /
// scoreChat réutilisés tels quels, pas réécrits) — voir chantier 2 de
// CHECKLIST_REPOSITIONNEMENT.md. Les calculateurs individuels et le
// calculateur d'espace vital restent inchangés à côté de cet outil.
export interface RaceDiagnosticItem extends RaceEspaceItem {
  coutMensuelMin: number;
  coutMensuelMax: number;
  // Anxiété de séparation / intolérance documentée à la solitude prolongée
  // — voir content.config.ts. N'existe que sur ce diagnostic, pas sur
  // l'espace vital qui n'a pas de critère de présence.
  intoleranceSolitude?: boolean;
}

type Presence = 'moins_4h' | '4_8h' | 'plus_8h';
type Budget = BudgetNiveau | 'peu_importe';

export interface Reponses {
  espece: Espece | null;
  surface: Surface | null;
  exterieur: Exterieur | null;
  etage: Etage | null;
  budget: Budget | null;
  presence: Presence | null;
  activite: Activite | null;
  experience: Experience | null;
}

export interface Critere {
  label: string;
  ok: boolean;
  detail: string;
}

export interface Resultat {
  race: RaceDiagnosticItem;
  score: number;
  criteres: Critere[];
}

export function scoreBudget(race: RaceDiagnosticItem, r: Reponses): Critere & { score: number } {
  if (!r.budget || r.budget === 'peu_importe') {
    return { label: 'Budget', ok: true, detail: 'Aucune contrainte de budget indiquée.', score: 0 };
  }
  const niveauRace = budgetRace(race.coutMensuelMin, race.coutMensuelMax);
  const ecart = BUDGET_ORDRE[niveauRace] - BUDGET_ORDRE[r.budget];
  if (ecart <= 0) {
    return {
      label: 'Budget',
      ok: true,
      detail: `Budget mensuel réel (${race.coutMensuelMin}-${race.coutMensuelMax} €) dans l'enveloppe visée.`,
      score: 2,
    };
  }
  return {
    label: 'Budget',
    ok: false,
    detail: `Budget mensuel réel (${race.coutMensuelMin}-${race.coutMensuelMax} €) au-dessus de l'enveloppe visée.`,
    score: -ecart * 2,
  };
}

// Le chat tolère mieux la solitude que le chien à niveau d'activité
// équivalent — traité différemment plutôt que la même règle pour les deux
// espèces (même principe que le calculateur d'espace vital). L'anxiété de
// séparation documentée sur certaines races (Bichon Frisé, Épagneul Breton,
// Siamois...) est un facteur réel et distinct du niveau d'activité — un
// chien calme peut très bien mal supporter la solitude, et inversement —
// donc prioritaire sur l'heuristique activité seule plutôt que d'y être
// noyé.
export function scorePresence(race: RaceDiagnosticItem, r: Reponses): Critere & { score: number } {
  const activite = NIVEAU_ORDRE[race.niveauActivite];

  if (r.presence !== 'moins_4h' && race.intoleranceSolitude) {
    return {
      label: 'Présence quotidienne',
      ok: false,
      detail: `Anxiété de séparation documentée sur cette race : ${r.presence === 'plus_8h' ? 'plus de 8h' : '4 à 8h'} seul chaque jour est à risque réel, indépendamment du niveau d'activité — une transition progressive à la solitude ou une solution de garde est recommandée.`,
      score: r.presence === 'plus_8h' ? -3 : -2,
    };
  }

  if (r.presence === 'plus_8h') {
    if (race.espece === 'chien' && activite >= 2) {
      return {
        label: 'Présence quotidienne',
        ok: false,
        detail: "Niveau d'activité élevé et plus de 8h seul chaque jour : risque réel de frustration comportementale (destructions, aboiements).",
        score: -3,
      };
    }
    if (race.espece === 'chat' && activite >= 3) {
      return {
        label: 'Présence quotidienne',
        ok: false,
        detail: "Niveau d'activité très élevé pour un chat livré à lui-même plus de 8h : prévoyez un environnement bien enrichi (arbre à chat, jouets automatiques).",
        score: -1,
      };
    }
    return {
      label: 'Présence quotidienne',
      ok: true,
      detail: race.espece === 'chien'
        ? 'Plus de 8h seul reste long pour un chien, même à activité modérée — une solution de garde en journée reste utile.'
        : 'Un chat s\'accommode généralement bien de longues journées seul, à condition d\'un environnement stimulant.',
      score: race.espece === 'chien' ? -1 : 0,
    };
  }
  if (r.presence === '4_8h') {
    if (race.espece === 'chien' && activite >= 3) {
      return {
        label: 'Présence quotidienne',
        ok: false,
        detail: "Niveau d'activité très élevé : même 4 à 8h seul peut être long sans dépense physique en amont.",
        score: -1,
      };
    }
    return { label: 'Présence quotidienne', ok: true, detail: 'Compatible avec une présence quotidienne modérée.', score: 0 };
  }
  return { label: 'Présence quotidienne', ok: true, detail: 'Présence importante à la maison : convient à tous les niveaux d\'activité.', score: 1 };
}

// Sans ce critère, une race très active ne pouvait que perdre des points et un
// visiteur peu disponible s'en voyait proposer. Même pas que le budget : 2 points
// quand le besoin correspond, -2 par niveau qui manque au visiteur.
export function scoreActivite(race: RaceDiagnosticItem, r: Reponses): Critere & { score: number } {
  if (!r.activite) return { label: 'Activité', ok: true, detail: 'Temps d\'activité non indiqué.', score: 0 };
  const manque = NIVEAU_ORDRE[race.niveauActivite] - ACTIVITE_CIBLE[r.activite];
  if (Math.abs(manque) <= 0.5) {
    return { label: 'Activité', ok: true, detail: 'Son besoin d\'activité correspond au temps que vous pouvez y consacrer.', score: 2 };
  }
  if (manque > 0) {
    return { label: 'Activité', ok: false, detail: 'Elle demande plus d\'activité que le temps que vous pouvez y consacrer.', score: -2 * Math.floor(manque) };
  }
  return { label: 'Activité', ok: true, detail: 'Elle demande moins d\'activité que ce que vous pouvez offrir.', score: 0 };
}

export function scoreExperience(race: RaceDiagnosticItem, r: Reponses): Critere & { score: number } {
  if (r.experience === 'debutant' && race.niveauActivite === 'tres_eleve') {
    return {
      label: 'Expérience requise',
      ok: false,
      detail: "Niveau d'activité très élevé : demande une vraie expérience d'éducation, moins recommandé pour un premier animal.",
      score: -3,
    };
  }
  return {
    label: 'Expérience requise',
    ok: true,
    detail: r.experience === 'confirme' ? 'Votre expérience couvre largement les besoins de cette race.' : 'Race adaptée à un premier animal.',
    score: 0,
  };
}

export function scoreGlobal(race: RaceDiagnosticItem, r: Reponses): Resultat {
  const espaceRes = race.espece === 'chien' ? scoreChien(race, r) : scoreChat(race, r);
  const espaceCritere: Critere = {
    label: 'Espace & logement',
    ok: espaceRes.score >= 1,
    detail: espaceRes.raisons.map((raison) => raison.texte).join(' '),
  };
  const budgetCritere = scoreBudget(race, r);
  const presenceCritere = scorePresence(race, r);
  const activiteCritere = scoreActivite(race, r);
  const experienceCritere = scoreExperience(race, r);

  return {
    race,
    score: espaceRes.score + budgetCritere.score + presenceCritere.score + activiteCritere.score + experienceCritere.score,
    criteres: [espaceCritere, budgetCritere, presenceCritere, activiteCritere, experienceCritere],
  };
}

// Ordre d'affichage : meilleur score d'abord, puis départage des égalités.
export function comparerResultats(a: Resultat, b: Resultat, r: Reponses): number {
  return (
    b.score - a.score ||
    departager(a.race.slug, b.race.slug, r, ecartLogement(a.race, r), ecartLogement(b.race, r))
  );
}
