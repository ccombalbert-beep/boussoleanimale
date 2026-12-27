import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { scoreChien, scoreChat } from '../src/lib/scoringEspace';
import { scoreActivite, scoreBudget, scoreExperience, scoreGlobal, scorePresence } from '../src/lib/scoringDiagnostic';
import { scoreRace } from '../src/lib/scoringQuiz';
import { combinaisons, racesDiagnostic, racesQuiz } from './fixtures';

// Empreinte de toutes les sorties (score + textes) sur toutes les réponses
// possibles : fige le comportement complet sans snapshot de plusieurs Mo.
const empreinte = (valeur: unknown) => createHash('sha256').update(JSON.stringify(valeur)).digest('hex').slice(0, 16);

const reponsesEspace = combinaisons({
  espece: ['chien', 'chat'],
  surface: ['petite', 'moyenne', 'grande', 'tres_grande'],
  exterieur: ['aucun', 'balcon', 'jardin'],
  etage: ['rdc_ascenseur', 'sans_ascenseur'],
} as const);

const reponsesDiagnostic = combinaisons({
  espece: ['chien', 'chat'],
  surface: ['petite', 'grande'],
  exterieur: ['aucun', 'jardin'],
  etage: ['rdc_ascenseur', 'sans_ascenseur'],
  budget: [null, 'bas', 'moyen', 'eleve', 'peu_importe'],
  presence: ['moins_4h', '4_8h', 'plus_8h'],
  activite: ['faible', 'modere', 'eleve'],
  experience: ['debutant', 'confirme'],
} as const);

const reponsesQuiz = combinaisons({
  logement: [null, 'appartement', 'maison_jardin'],
  taille: [null, 'petit', 'moyen', 'grand', 'peu_importe'],
  activite: [null, 'faible', 'modere', 'eleve'],
  experience: [null, 'debutant', 'confirme'],
  budget: [null, 'bas', 'moyen', 'eleve', 'peu_importe'],
  aboiement: [null, 'faible', 'peu_importe'],
  enfants: [null, true, false],
} as const);

describe('scoring espace vital', () => {
  it('chien: petit gabarit en studio sans extérieur', () => {
    const res = scoreChien(racesDiagnostic[0], { espece: 'chien', surface: 'petite', exterieur: 'aucun', etage: 'rdc_ascenseur' });
    expect(res.score).toBe(3);
    expect(res.raisons.map((r) => r.positif)).toEqual([true, true]);
  });

  it('chien: grand gabarit très actif, studio, escaliers', () => {
    const res = scoreChien(racesDiagnostic[3], { espece: 'chien', surface: 'petite', exterieur: 'aucun', etage: 'sans_ascenseur' });
    // écart -2 (x2 = -4), non adapté appart -3, activité très élevée sans extérieur -2, escaliers (gabarit) -1
    expect(res.score).toBe(-10);
  });

  it('chien: grande surface et jardin lèvent la réserve appartement', () => {
    const res = scoreChien(racesDiagnostic[3], { espece: 'chien', surface: 'grande', exterieur: 'jardin', etage: 'rdc_ascenseur' });
    // gabarit +3, jardin +2, aucune pénalité appartement
    expect(res.score).toBe(5);
  });

  it('chat: race adaptée à l’appartement', () => {
    const res = scoreChat(racesDiagnostic[5], { espece: 'chat', surface: 'petite', exterieur: 'aucun', etage: 'rdc_ascenseur' });
    expect(res.score).toBe(3);
  });

  it.each([
    ['chiens', racesDiagnostic.filter((r) => r.espece === 'chien'), scoreChien],
    ['chats', racesDiagnostic.filter((r) => r.espece === 'chat'), scoreChat],
  ] as const)('empreinte complète %s', (_nom, races, fn) => {
    const sorties = races.map((race) => reponsesEspace.map((r) => fn(race, r)));
    expect(empreinte(sorties)).toMatchSnapshot();
  });
});

describe('scoring diagnostic unifié', () => {
  const type = { budgetPeuImporte: { espece: 'chien', surface: 'grande', exterieur: 'jardin', etage: 'rdc_ascenseur', budget: 'peu_importe', presence: 'moins_4h', activite: 'eleve', experience: 'confirme' } } as const;

  it('budget: aucune contrainte', () => {
    expect(scoreBudget(racesDiagnostic[0], type.budgetPeuImporte).score).toBe(0);
  });

  it('présence: anxiété de séparation plus de 8h', () => {
    const res = scorePresence(racesDiagnostic[0], { ...type.budgetPeuImporte, presence: 'plus_8h' });
    expect(res.ok).toBe(false);
    expect(res.score).toBe(-3);
  });

  it.each([
    ['faible', 'faible', 2],
    ['faible', 'eleve', -4],
    ['faible', 'tres_eleve', -6],
    ['modere', 'eleve', -2],
    ['eleve', 'eleve', 2],
    ['eleve', 'tres_eleve', 2],
    ['eleve', 'faible', 0],
  ] as const)('activité offerte %s, race %s : %i', (activite, niveauActivite, attendu) => {
    expect(scoreActivite({ ...racesDiagnostic[0], niveauActivite }, { ...type.budgetPeuImporte, activite }).score).toBe(attendu);
  });

  it('expérience: débutant face à une race très active', () => {
    const res = scoreExperience(racesDiagnostic[3], { ...type.budgetPeuImporte, experience: 'debutant' });
    expect(res.score).toBe(-3);
  });

  it('empreinte complète du score global', () => {
    const sorties = racesDiagnostic.map((race) => reponsesDiagnostic.map((r) => scoreGlobal(race, r)));
    expect(empreinte(sorties)).toMatchSnapshot();
  });
});

describe('scoring quiz race', () => {
  it('appartement + race non adaptée: pénalité', () => {
    const rep = { logement: 'appartement', taille: null, activite: null, experience: null, budget: null, aboiement: null, enfants: null } as const;
    expect(scoreRace(racesQuiz[1], rep).score).toBe(-6);
  });

  it('enfants: race non recommandée écartée', () => {
    const rep = { logement: null, taille: null, activite: null, experience: null, budget: null, aboiement: null, enfants: true } as const;
    expect(scoreRace(racesQuiz[1], rep).score).toBe(-10);
  });

  it('empreinte complète', () => {
    const sorties = racesQuiz.map((race) => reponsesQuiz.map((r) => scoreRace(race, r)));
    expect(empreinte(sorties)).toMatchSnapshot();
  });
});
