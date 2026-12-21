import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { budgetRace, notesSante, tailleChien, departager } from '../src/lib/raceScoring';
import { palierPrixAchat } from '../src/lib/budget';
import { tronquerPourMeta } from '../src/lib/seo';

describe('raceScoring', () => {
  it('tailleChien: bornes à 9 kg et 23 kg (poids moyen)', () => {
    expect(tailleChien(8, 9)).toBe('petit');
    expect(tailleChien(9, 9)).toBe('moyen');
    expect(tailleChien(22, 23)).toBe('moyen');
    expect(tailleChien(23, 23)).toBe('grand');
  });

  it('budgetRace: bornes à 70 € et 120 € (coût moyen)', () => {
    expect(budgetRace(60, 79)).toBe('bas');
    expect(budgetRace(70, 70)).toBe('moyen');
    expect(budgetRace(119, 119)).toBe('moyen');
    expect(budgetRace(120, 120)).toBe('eleve');
  });

  it('notesSante: brachycéphale et chaleur ne dupliquent pas la note', () => {
    expect(notesSante({})).toEqual([]);
    expect(notesSante({ brachycephale: true, sensibiliteChaleur: true })).toHaveLength(1);
    expect(notesSante({ risqueSurpoids: true, sensibiliteFroid: true, sensibiliteChaleur: true })).toHaveLength(3);
  });
});

describe('palierPrixAchat', () => {
  // Le code insère des espaces insécables : on compare à espacement normalisé.
  const normaliser = (t: string) => t.replace(/\s/g, ' ');

  it.each([
    [500, 600, 'moins de 700 €'],
    [900, 1000, '700 à 1 200 €'],
    [2600, 3000, 'plus de 2 500 €'],
    [0, 800, 'moins de 1 200 €'],
    [500, 2000, 'moins de 2 500 €'],
    [800, 3000, 'plus de 700 €'],
  ] as const)('%i-%i', (min, max, attendu) => {
    expect(normaliser(palierPrixAchat(min, max))).toBe(attendu);
  });

  // Régression : une fourchette large qui part sous 700 € et dépasse 2 500 €
  // lisait SEUILS[4] (indéfini) et plantait.
  it('fourchette couvrant tous les paliers', () => {
    expect(normaliser(palierPrixAchat(500, 3000))).toBe('moins de 700 € à plus de 2 500 €');
    expect(normaliser(palierPrixAchat(0, 5000))).toBe('moins de 700 € à plus de 2 500 €');
  });
});

describe('tronquerPourMeta', () => {
  it('laisse intact un texte court', () => {
    expect(tronquerPourMeta('Court.')).toBe('Court.');
  });
  it('coupe en fin de phrase quand elle remplit 65 % de la place', () => {
    const phrase = 'a'.repeat(110);
    expect(tronquerPourMeta(`${phrase}. Suite du texte qui dépasse largement la limite de caractères autorisée ici.`)).toBe(`${phrase}.`);
  });
  it('coupe sur un mot avec une ellipse sinon', () => {
    const res = tronquerPourMeta('mot '.repeat(60));
    expect(res.endsWith('…')).toBe(true);
    expect(res.length).toBeLessThanOrEqual(156);
  });
});

describe('consentement', () => {
  const stockage = new Map<string, string>();

  beforeEach(() => {
    stockage.clear();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => stockage.get(k) ?? null,
      setItem: (k: string, v: string) => void stockage.set(k, v),
    });
    vi.stubGlobal('window', { dispatchEvent: vi.fn() });
    vi.stubGlobal('CustomEvent', class { constructor(public type: string, public init?: unknown) {} });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('aucun consentement par défaut: rien n’est autorisé', async () => {
    const { lireConsentement, consentementDonne } = await import('../src/lib/consentement');
    expect(lireConsentement()).toBeNull();
    expect(consentementDonne('audience')).toBe(false);
    expect(consentementDonne('publicite')).toBe(false);
  });

  it('écrit puis relit le choix', async () => {
    const { ecrireConsentement, consentementDonne } = await import('../src/lib/consentement');
    ecrireConsentement({ audience: true, publicite: false });
    expect(consentementDonne('audience')).toBe(true);
    expect(consentementDonne('publicite')).toBe(false);
  });

  it('expire après 6 mois', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const { ecrireConsentement, consentementDonne } = await import('../src/lib/consentement');
    ecrireConsentement({ audience: true, publicite: false });
    vi.setSystemTime(new Date('2026-06-30T00:00:00Z'));
    expect(consentementDonne('audience')).toBe(true);
    vi.setSystemTime(new Date('2026-07-05T00:00:00Z'));
    expect(consentementDonne('audience')).toBe(false);
  });

  it('ignore un consentement d’une autre version ou illisible', async () => {
    const { lireConsentement } = await import('../src/lib/consentement');
    stockage.set('consentement-cookies', JSON.stringify({ necessaire: true, audience: true, publicite: false, date: new Date().toISOString(), version: 99 }));
    expect(lireConsentement()).toBeNull();
    stockage.set('consentement-cookies', '{pas du json');
    expect(lireConsentement()).toBeNull();
  });

  it.each([
    ['null', 'null'],
    ['un nombre', '42'],
    ['audience non booléenne', JSON.stringify({ necessaire: true, audience: 'true', publicite: false, date: new Date().toISOString(), version: 1 })],
    ['champs manquants', JSON.stringify({ audience: true, version: 1 })],
  ])('ignore un consentement mal formé: %s', async (_nom, brut) => {
    const { lireConsentement, consentementDonne } = await import('../src/lib/consentement');
    stockage.set('consentement-cookies', brut);
    expect(lireConsentement()).toBeNull();
    expect(consentementDonne('audience')).toBe(false);
  });
});

describe('favoris', () => {
  const stockage = new Map<string, string>();

  beforeEach(() => {
    stockage.clear();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => stockage.get(k) ?? null,
      setItem: (k: string, v: string) => void stockage.set(k, v),
    });
    vi.stubGlobal('window', { dispatchEvent: vi.fn() });
    vi.stubGlobal('CustomEvent', class { constructor(public type: string, public init?: unknown) {} });
  });
  afterEach(() => vi.unstubAllGlobals());

  const CLE = 'favoris-boussole-animale';

  it('vide par défaut', async () => {
    const { lireFavoris } = await import('../src/lib/favoris');
    expect(lireFavoris()).toEqual({ chiens: [], chats: [], guides: [] });
  });

  it('bascule un favori puis le retire', async () => {
    const { basculerFavori, estFavori } = await import('../src/lib/favoris');
    expect(basculerFavori('chiens', 'labrador')).toBe(true);
    expect(estFavori('chiens', 'labrador')).toBe(true);
    expect(basculerFavori('chiens', 'labrador')).toBe(false);
    expect(estFavori('chiens', 'labrador')).toBe(false);
  });

  it('écarte les valeurs qui ne sont pas des chaînes et le JSON invalide', async () => {
    const { lireFavoris } = await import('../src/lib/favoris');
    stockage.set(CLE, JSON.stringify({ chiens: ['a', 3, null, 'b'], chats: 'x' }));
    expect(lireFavoris()).toEqual({ chiens: ['a', 'b'], chats: [], guides: [] });
    stockage.set(CLE, 'null');
    expect(lireFavoris()).toEqual({ chiens: [], chats: [], guides: [] });
    stockage.set(CLE, '{oups');
    expect(lireFavoris()).toEqual({ chiens: [], chats: [], guides: [] });
  });
});

describe('departager', () => {
  const reponses = { surface: 'grande' };

  it('privilégie le plus petit écart', () => {
    expect(departager('a', 'b', reponses, 0, 1)).toBeLessThan(0);
  });

  it('stable et antisymétrique à écart égal', () => {
    const ordre = departager('a', 'b', reponses);
    expect(ordre).not.toBe(0);
    expect(departager('a', 'b', reponses)).toBe(ordre);
    expect(departager('b', 'a', reponses)).toBe(-ordre);
  });
});
