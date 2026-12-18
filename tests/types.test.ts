import type { CollectionEntry } from 'astro:content';
import { describe, expectTypeOf, it } from 'vitest';
import type { Aboiement, NiveauActivite } from '../src/lib/raceScoring';

// Contrôle de type uniquement (vérifié par `astro check`) : si un schéma de
// content.config.ts change de vocabulaire, ce fichier ne compile plus et on
// sait qu'il faut mettre à jour src/lib/raceScoring.ts.
describe('vocabulaire partagé = schémas des fiches', () => {
  it('niveauActivite', () => {
    expectTypeOf<CollectionEntry<'chiens'>['data']['niveauActivite']>().toEqualTypeOf<NiveauActivite>();
    expectTypeOf<CollectionEntry<'chats'>['data']['niveauActivite']>().toEqualTypeOf<NiveauActivite>();
  });
  it('aboiement', () => {
    expectTypeOf<NonNullable<CollectionEntry<'chiens'>['data']['aboiement']>>().toEqualTypeOf<Aboiement>();
  });
});
