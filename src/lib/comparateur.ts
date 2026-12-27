// Sélection de races à comparer : elle vit dans l'adresse de la page.
import type { Espece } from './raceScoring';

export const MAX_COMPARAISON = 3;

export interface SelectionComparateur {
  espece: Espece;
  slugs: string[];
}

// Lit « ?especes=chien&races=a,b ». L'adresse peut être modifiée ou partagée à
// la main : doublons et races inconnues sont écartés et la limite de la barre
// « Comparer » s'applique. Moins de deux races : rien à comparer.
export function lireSelection(recherche: string, connues: Record<Espece, readonly string[]>): SelectionComparateur | null {
  const params = new URLSearchParams(recherche);
  const espece = params.get('especes');
  if (espece !== 'chien' && espece !== 'chat') return null;
  const slugs = [...new Set((params.get('races') ?? '').split(','))]
    .filter((slug) => connues[espece].includes(slug))
    .slice(0, MAX_COMPARAISON);
  return slugs.length < 2 ? null : { espece, slugs };
}

export function adresseComparateur({ espece, slugs }: SelectionComparateur): string {
  return `/comparateur/?${new URLSearchParams({ especes: espece, races: slugs.join(',') })}`;
}
