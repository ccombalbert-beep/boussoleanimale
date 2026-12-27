import { trackEvent } from '../lib/analytics';

// Sous un résultat : une seule suite proposée, pour enchaîner les outils
// (quiz → espace vital → budget) sans concurrencer les fiches de race.
export const ETAPES = {
  espace_vital: {
    href: '/outils/espace-vital/',
    titre: 'Votre logement convient-il ?',
    texte: '4 questions sur votre logement, pour croiser surface, extérieur et étage avec le gabarit des races.',
    lien: 'Vérifier mon logement →',
  },
  budget_chien: {
    href: '/outils/cout-mensuel-chien/',
    titre: 'Et le budget ?',
    texte: 'Estimez ce que coûte un chien chaque mois avant de vous décider.',
    lien: 'Estimer le budget mensuel →',
  },
  budget_chat: {
    href: '/outils/cout-mensuel-chat/',
    titre: 'Et le budget ?',
    texte: 'Estimez ce que coûte un chat chaque mois avant de vous décider.',
    lien: 'Estimer le budget mensuel →',
  },
};

interface Props {
  // Outil dont on affiche le résultat.
  depuis: 'quiz' | 'espace_vital' | 'diagnostic_unifie';
  cible: keyof typeof ETAPES;
}

export default function ProchaineEtape({ depuis, cible }: Props) {
  const etape = ETAPES[cible];
  return (
    <div class="mt-8 border-t-2 border-encre-900 pt-5">
      <p class="label text-terracotta-600">Étape suivante</p>
      <h3 class="mt-2 font-display text-xl font-medium text-encre-900">{etape.titre}</h3>
      <p class="mt-1 text-encre-700">{etape.texte}</p>
      <a
        href={etape.href}
        onClick={() => trackEvent('resultat_clic_outil', { calculator: depuis, cible })}
        class="mt-4 inline-flex min-h-11 items-center border border-encre-900 bg-encre-900 px-5 text-sm font-medium text-sable-50 transition-colors duration-200 hover:border-terracotta-600 hover:bg-terracotta-600"
      >
        {etape.lien}
      </a>
    </div>
  );
}
