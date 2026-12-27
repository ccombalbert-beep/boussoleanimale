import { describe, expect, it } from 'vitest';
import { ageHumain, coutChat, coutChien } from '../src/lib/calculs';
import { adresseComparateur, lireSelection } from '../src/lib/comparateur';

describe('calculateur d’âge', () => {
  it.each([
    ['chien', 'petit', 0, 0],
    ['chien', 'petit', 1, 15],
    ['chien', 'petit', 2, 24],
    ['chien', 'petit', 10, 56],
    ['chien', 'moyen', 10, 64],
    ['chien', 'grand', 10, 72],
    ['chien', 'geant', 10, 80],
    ['chat', 'geant', 10, 56], // le gabarit ne compte pas chez le chat
    ['chat', 'moyen', 22, 104],
  ] as const)('%s %s à %i ans : %i ans humains', (espece, taille, age, attendu) => {
    expect(ageHumain(espece, taille, age)).toBe(attendu);
  });
});

describe('calculateur de budget chien', () => {
  const base = { taille: 'moyen', gamme: 'standard', assurance: false, formule: 'intermediaire', toilettage: false } as const;

  it('alimentation et santé courante selon le gabarit', () => {
    expect(coutChien({ ...base, taille: 'petit' }).total).toBe(43);
    expect(coutChien(base).total).toBe(65);
    expect(coutChien({ ...base, taille: 'grand' }).total).toBe(92);
  });

  it('la formule ne compte que si l’assurance est cochée', () => {
    expect(coutChien({ ...base, formule: 'premium' }).total).toBe(65);
    expect(coutChien({ ...base, formule: 'premium', assurance: true }).total).toBe(109);
    expect(coutChien({ ...base, formule: 'economique', assurance: true }).total).toBe(77);
  });

  it('le total est la somme des lignes affichées', () => {
    const { total, ...lignes } = coutChien({ taille: 'grand', gamme: 'premium', assurance: true, formule: 'premium', toilettage: true });
    expect(total).toBe(226);
    expect(Object.values(lignes).reduce((a, b) => a + b, 0)).toBe(total);
  });
});

describe('calculateur de budget chat', () => {
  it('au plus bas et au plus haut', () => {
    expect(coutChat({ gamme: 'standard', litiere: 'standard', assurance: false, exterieur: false }).total).toBe(47);
    const { total, ...lignes } = coutChat({ gamme: 'premium', litiere: 'agglomerante', assurance: true, exterieur: true });
    expect(total).toBe(103);
    expect(Object.values(lignes).reduce((a, b) => a + b, 0)).toBe(total);
  });
});

describe('adresse du comparateur', () => {
  const connues = { chien: ['labrador', 'beagle', 'chihuahua', 'carlin'], chat: ['persan', 'siamois'] };
  const lire = (recherche: string) => lireSelection(recherche, connues);

  it('relit l’adresse qu’il écrit', () => {
    const selection = { espece: 'chien', slugs: ['labrador', 'beagle'] } as const;
    const adresse = adresseComparateur({ espece: selection.espece, slugs: [...selection.slugs] });
    expect(adresse).toBe('/comparateur/?especes=chien&races=labrador%2Cbeagle');
    expect(lire(adresse.slice(adresse.indexOf('?')))).toEqual(selection);
  });

  it('écarte les doublons et les races inconnues', () => {
    expect(lire('?especes=chien&races=labrador,labrador,zzz,beagle,')?.slugs).toEqual(['labrador', 'beagle']);
    expect(lire('?especes=chien&races=labrador,labrador')).toBeNull();
  });

  it('garde trois races au plus', () => {
    expect(lire('?especes=chien&races=labrador,beagle,chihuahua,carlin')?.slugs).toEqual(['labrador', 'beagle', 'chihuahua']);
  });

  it.each(['', '?races=labrador,beagle', '?especes=lapin&races=labrador,beagle', '?especes=chien', '?especes=chien&races=labrador', '?especes=chat&races=labrador,beagle'])(
    'ne compare rien avec « %s »',
    (recherche) => expect(lire(recherche)).toBeNull(),
  );
});
