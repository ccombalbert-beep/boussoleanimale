import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ETAPES } from '../src/components/ProchaineEtape';
import { trackEvent } from '../src/lib/analytics';
import { consentementDonne, VERSION_CONSENTEMENT } from '../src/lib/consentement';

// Le script d'Analytics.astro est exécuté tel qu'il part en ligne, dans un faux
// navigateur : c'est lui qui décide si Google Analytics se charge.
const source = readFileSync(new URL('../src/components/Analytics.astro', import.meta.url), 'utf8');
const script = source.match(/<script[^>]*is:inline[^>]*>([\s\S]*?)<\/script>/)![1];

const CLE = 'consentement-cookies';
const choix = (modifications: object = {}) =>
  JSON.stringify({ necessaire: true, audience: true, publicite: false, date: new Date().toISOString(), version: VERSION_CONSENTEMENT, ...modifications });

const fauxStockage = (stockage: Map<string, string>) => ({
  getItem: (k: string) => stockage.get(k) ?? null,
  setItem: (k: string, v: string) => void stockage.set(k, v),
  removeItem: (k: string) => void stockage.delete(k),
});

function visiter({ stocke, recherche = '', stockage = new Map<string, string>() }: { stocke?: string; recherche?: string; stockage?: Map<string, string> } = {}) {
  if (stocke !== undefined) stockage.set(CLE, stocke);
  const charges: string[] = [];
  const cookiesEcrits: string[] = [];
  let ecouteur: (evenement: unknown) => void = () => {};
  const window: Record<string, any> = {
    location: { search: recherche },
    addEventListener: (_nom: string, fonction: typeof ecouteur) => (ecouteur = fonction),
  };
  const document = {
    get cookie() {
      return '_ga=1; _ga_M7EZ=2; autre=3';
    },
    set cookie(valeur: string) {
      cookiesEcrits.push(valeur);
    },
    createElement: () => ({}) as { src?: string },
    head: { appendChild: (balise: { src: string }) => charges.push(balise.src) },
  };
  runInNewContext(script, {
    window,
    document,
    location: { hostname: 'boussoleanimale.fr' },
    localStorage: fauxStockage(stockage),
    URLSearchParams,
    mesureId: 'G-TEST',
    versionConsentement: VERSION_CONSENTEMENT,
  });
  const repondre = (audience: boolean) => ecouteur({ detail: { audience } });
  return { window, charges, cookiesEcrits, stockage, repondre };
}

describe('déclenchement de Google Analytics', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['aucun choix', undefined, false],
    ['accord', choix(), true],
    ['refus', choix({ audience: false }), false],
    ['accord d’une autre version', choix({ version: VERSION_CONSENTEMENT + 1 }), false],
    ['accord de plus de 6 mois', choix({ date: '2020-01-01T00:00:00.000Z' }), false],
    ['accord sans date', choix({ date: undefined }), false],
    ['valeur incomplète', JSON.stringify({ audience: true, date: new Date().toISOString() }), false],
    ['« true » en texte', choix({ audience: 'true' }), false],
    ['texte illisible', '{oups', false],
    ['null', 'null', false],
  ])('%s : même décision que le bandeau', (_nom, stocke, attendu) => {
    const { charges } = visiter({ stocke });
    vi.stubGlobal('localStorage', fauxStockage(new Map(stocke === undefined ? [] : [[CLE, stocke]])));
    expect(charges.length > 0).toBe(attendu);
    expect(consentementDonne('audience')).toBe(attendu);
  });

  it('se charge une seule fois quand l’accord arrive en cours de visite', () => {
    const visite = visiter();
    visite.repondre(true);
    visite.repondre(true);
    expect(visite.charges).toEqual(['https://www.googletagmanager.com/gtag/js?id=G-TEST']);
    // gtag.js attend l'objet `arguments`, pas un tableau.
    expect(Object.prototype.toString.call(visite.window.dataLayer[0])).toBe('[object Arguments]');
  });

  it('s’arrête et efface ses cookies au retrait de l’accord', () => {
    const visite = visiter({ stocke: choix() });
    visite.repondre(false);
    expect(visite.window['ga-disable-G-TEST']).toBe(true);
    expect(visite.cookiesEcrits.some((c) => c.startsWith('_ga=;'))).toBe(true);
    expect(visite.cookiesEcrits.some((c) => c.startsWith('autre='))).toBe(false);
  });

  it('ne compte pas le navigateur exclu par ?stats=off, jusqu’à ?stats=on', () => {
    const stockage = new Map<string, string>();
    expect(visiter({ stocke: choix(), recherche: '?stats=off', stockage }).charges).toHaveLength(0);
    expect(visiter({ stockage }).charges).toHaveLength(0);
    expect(visiter({ recherche: '?stats=on', stockage }).charges).toHaveLength(1);
  });
});

describe('clics sous les résultats des outils', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('ne mesure rien tant que Google Analytics n’est pas chargé', () => {
    const window: Record<string, unknown> = {};
    vi.stubGlobal('window', window);
    trackEvent('resultat_clic_outil', { calculator: 'quiz', cible: 'espace_vital' });
    // Rien n’est gardé en attente pour un accord donné plus tard.
    expect(window).toEqual({});
  });

  it('transmet le clic une fois Google Analytics chargé', () => {
    const gtag = vi.fn();
    vi.stubGlobal('window', { gtag });
    trackEvent('resultat_clic_fiche', { calculator: 'quiz' });
    expect(gtag).toHaveBeenCalledWith('event', 'resultat_clic_fiche', { calculator: 'quiz' });
  });

  // Ces liens n’apparaissent qu’après un résultat : l’audit des liens ne les voit pas.
  it.each(Object.values(ETAPES))('l’étape suivante $href mène à une page existante', ({ href }) => {
    expect(existsSync(new URL(`../src/pages${href.replace(/\/$/, '')}.astro`, import.meta.url))).toBe(true);
  });
});
