// Calculs des trois calculateurs (âge, budget chien, budget chat), sortis des
// composants pour pouvoir être testés.
import type { Espece } from './raceScoring';

export type TailleAge = 'petit' | 'moyen' | 'grand' | 'geant';
export type TailleCout = 'petit' | 'moyen' | 'grand';
export type Gamme = 'standard' | 'premium';
export type Litiere = 'standard' | 'agglomerante';

// Barème indicatif (il n'existe pas de formule officielle) :
// 1 an = 15 ans humains, 2 ans = 24 ans humains, puis un rythme annuel qui
// varie selon le gabarit pour les chiens (les grandes races vieillissent
// plus vite après leur maturité), et fixe pour les chats.
const RYTHME_ANNUEL_CHIEN: Record<TailleAge, number> = {
  petit: 4,
  moyen: 5,
  grand: 6,
  geant: 7,
};
const RYTHME_ANNUEL_CHAT = 4;

export function ageHumain(espece: Espece, taille: TailleAge, ageAnimal: number): number {
  const rythme = espece === 'chien' ? RYTHME_ANNUEL_CHIEN[taille] : RYTHME_ANNUEL_CHAT;
  if (ageAnimal <= 0) return 0;
  if (ageAnimal === 1) return 15;
  return Math.round(24 + (ageAnimal - 2) * rythme);
}

const ALIMENTATION_CHIEN: Record<TailleCout, Record<Gamme, number>> = {
  petit: { standard: 25, premium: 45 },
  moyen: { standard: 40, premium: 70 },
  grand: { standard: 60, premium: 110 },
};

// Antiparasitaires, vermifuges et provision santé courante — les doses et la
// plupart des actes vétérinaires courants se calculent au poids (voir notre
// guide sur le budget d'un chien), donc ce forfait doit varier avec le
// gabarit comme le fait déjà le coût de l'assurance ci-dessous. Corrigé
// suite à un audit de cohérence (15/09/2026) : un montant fixe de 25 €
// contredisait ce que le site explique lui-même dans sa FAQ budget.
const HYGIENE_VETERINAIRE_BASE: Record<TailleCout, number> = {
  petit: 18,
  moyen: 25,
  grand: 32,
};

// Prix mensuel moyen d'une assurance santé chien selon la formule, d'après le
// baromètre du comparateur lecomparateurassurance.com (mars 2026, 4 996 primes).
export type Formule = 'economique' | 'intermediaire' | 'premium';
export const ASSURANCE_FORMULE: Record<Formule, number> = { economique: 12, intermediaire: 28, premium: 44 };

export function coutChien(choix: { taille: TailleCout; gamme: Gamme; assurance: boolean; formule: Formule; toilettage: boolean }) {
  const alimentation = ALIMENTATION_CHIEN[choix.taille][choix.gamme];
  const hygieneVeterinaireBase = HYGIENE_VETERINAIRE_BASE[choix.taille];
  const assuranceCout = choix.assurance ? ASSURANCE_FORMULE[choix.formule] : 0;
  const toilettageCout = choix.toilettage ? 40 : 0;
  const total = alimentation + hygieneVeterinaireBase + assuranceCout + toilettageCout;
  return { alimentation, hygieneVeterinaireBase, assuranceCout, toilettageCout, total };
}

const ALIMENTATION_CHAT: Record<Gamme, number> = {
  standard: 20,
  premium: 40,
};

const LITIERE: Record<Litiere, number> = {
  standard: 12,
  agglomerante: 20,
};

export function coutChat(choix: { gamme: Gamme; litiere: Litiere; assurance: boolean; exterieur: boolean }) {
  const alimentation = ALIMENTATION_CHAT[choix.gamme];
  const litiereCout = LITIERE[choix.litiere];
  const santeBase = 15; // antiparasitaires, provision santé courante
  const assuranceCout = choix.assurance ? 20 : 0;
  // Un chat sortant est globalement moins exposé aux accidents domestiques
  // mais plus aux parasites, bagarres et maladies infectieuses transmissibles :
  // le suivi vétérinaire de base est en pratique un peu plus sollicité.
  const exterieurCout = choix.exterieur ? 8 : 0;
  const total = alimentation + litiereCout + santeBase + assuranceCout + exterieurCout;
  return { alimentation, litiereCout, santeBase, assuranceCout, exterieurCout, total };
}
