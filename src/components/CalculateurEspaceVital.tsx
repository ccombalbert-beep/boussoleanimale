import { useEffect, useRef, useState } from 'preact/hooks';
import { trackEvent } from '../lib/analytics';
import ProchaineEtape from './ProchaineEtape';
import { departager, notesSante } from '../lib/raceScoring';
import { scoreChien, scoreChat, ecartLogement, type RaceEspaceItem, type Reponses } from '../lib/scoringEspace';

interface Props {
  races: RaceEspaceItem[];
}

const QUESTIONS = [
  {
    key: 'espece' as const,
    label: 'Pour quel animal ?',
    options: [
      { value: 'chien', label: 'Un chien' },
      { value: 'chat', label: 'Un chat' },
    ],
  },
  {
    key: 'surface' as const,
    label: 'Quelle est la surface de votre logement ?',
    options: [
      { value: 'petite', label: 'Moins de 30 m²' },
      { value: 'moyenne', label: '30 à 60 m²' },
      { value: 'grande', label: '60 à 100 m²' },
      { value: 'tres_grande', label: 'Plus de 100 m²' },
    ],
  },
  {
    key: 'exterieur' as const,
    label: 'Avez-vous accès à un extérieur privé ?',
    options: [
      { value: 'aucun', label: 'Aucun' },
      { value: 'balcon', label: 'Balcon ou terrasse' },
      { value: 'jardin', label: 'Jardin' },
    ],
  },
  {
    key: 'etage' as const,
    label: 'À quel étage se trouve votre logement ?',
    options: [
      { value: 'rdc_ascenseur', label: 'Rez-de-chaussée ou avec ascenseur' },
      { value: 'sans_ascenseur', label: 'En étage, sans ascenseur' },
    ],
  },
];

const boutonReponse =
  'select-none block w-full border border-sable-400 bg-sable-50 px-4 py-3 text-left font-medium transition-colors duration-150 hover:border-terracotta-400 active:scale-[0.98]';

export default function CalculateurEspaceVital({ races }: Props) {
  const [step, setStep] = useState(0);
  const [reponses, setReponses] = useState<Reponses>({ espece: null, surface: null, exterieur: null, etage: null });
  const [termine, setTermine] = useState(false);

  const titreRef = useRef<HTMLHeadingElement>(null);
  const premierRendu = useRef(true);
  const enTraitement = useRef(false);
  const premierRenduAnalytics = useRef(true);

  useEffect(() => {
    enTraitement.current = false;
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    titreRef.current?.focus();
  }, [step, termine]);

  const totalSteps = QUESTIONS.length;

  function repondre(key: keyof Reponses, value: string) {
    if (enTraitement.current) return;
    enTraitement.current = true;
    setReponses((prev) => ({ ...prev, [key]: value }));
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      setTermine(true);
    }
  }

  const racesFiltrees = races.filter((r) => r.espece === reponses.espece);
  const resultats = termine
    ? [...racesFiltrees]
        .map((race) => (reponses.espece === 'chien' ? scoreChien(race, reponses) : scoreChat(race, reponses)))
        .sort(
          (a, b) =>
            b.score - a.score ||
            departager(a.race.slug, b.race.slug, reponses, ecartLogement(a.race, reponses), ecartLogement(b.race, reponses))
        )
        .slice(0, 4)
    : [];

  useEffect(() => {
    if (premierRenduAnalytics.current) {
      premierRenduAnalytics.current = false;
      trackEvent('calculator_view', { calculator: 'espace_vital' });
      return;
    }
    if (termine) {
      trackEvent('calculator_interact', { calculator: 'espace_vital', field: 'resultat', value: resultats[0]?.race.slug });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [termine]);

  function interagir(field: string, value: string) {
    trackEvent('calculator_interact', { calculator: 'espace_vital', field, value });
  }

  function recommencer() {
    setReponses({ espece: null, surface: null, exterieur: null, etage: null });
    setStep(0);
    setTermine(false);
  }

  let contenu;

  if (termine) {
    contenu = (
      <div>
        <h2 ref={titreRef} tabIndex={-1} class="mb-6 font-display text-2xl font-medium text-encre-900">
          Races compatibles avec votre logement
        </h2>
        <div class="space-y-4">
          {resultats.map((res, i) => {
            const notes = notesSante(res.race);
            return (
            <div key={res.race.slug} class="border border-sable-300 bg-sable-50 p-5">
              <p class="text-sm font-medium text-terracotta-600">#{i + 1} correspondance</p>
              <h3 class="mt-1 font-display text-xl font-medium">{res.race.nom}</h3>
              <p class="mt-1 text-encre-700">{res.race.resume}</p>
              <ul class="mt-4 space-y-1.5 text-sm">
                {res.raisons.map((raison) => (
                  <li key={raison.texte} class={`flex gap-2 ${raison.positif ? 'text-pin-700' : 'text-encre-700'}`}>
                    <span aria-hidden="true">{raison.positif ? '✓' : '△'}</span>
                    <span>{raison.texte}</span>
                  </li>
                ))}
              </ul>
              {notes.length > 0 && (
                <div class="mt-4 border-t border-sable-300 pt-3">
                  <p class="text-xs font-medium uppercase tracking-wide text-encre-700/70">À savoir</p>
                  <ul class="mt-1.5 space-y-1 text-sm text-encre-700">
                    {notes.map((note) => (
                      <li key={note} class="flex gap-2">
                        <span aria-hidden="true">ℹ</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <a
                href={`/${res.race.espece === 'chien' ? 'chiens' : 'chats'}/races/${res.race.slug}/`}
                onClick={() => trackEvent('resultat_clic_fiche', { calculator: 'espace_vital' })}
                class="mt-4 inline-block text-sm font-medium text-encre-900 hover:text-terracotta-600"
              >
                Voir la fiche complète →
              </a>
            </div>
            );
          })}
        </div>
        <ProchaineEtape depuis="espace_vital" cible={reponses.espece === 'chat' ? 'budget_chat' : 'budget_chien'} />
        <button
          type="button"
          onClick={recommencer}
          class="mt-6 border border-sable-400 px-5 py-2 text-sm font-medium transition-colors duration-150 hover:border-terracotta-400 active:scale-[0.98]"
        >
          Recommencer
        </button>
      </div>
    );
  } else {
    const q = QUESTIONS[step];
    contenu = (
      <div>
        <p class="mb-2 text-sm text-encre-700/80">
          Question {step + 1} / {totalSteps}
        </p>
        <h2 ref={titreRef} tabIndex={-1} class="mb-6 font-display text-xl font-medium text-encre-900">
          {q.label}
        </h2>
        <div class="space-y-3">
          {q.options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                repondre(q.key, opt.value);
                interagir(q.key, opt.value);
              }}
              class={boutonReponse}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div class="fade-in" key={termine ? 'resultat' : `q${step}`}>
      {contenu}
    </div>
  );
}
