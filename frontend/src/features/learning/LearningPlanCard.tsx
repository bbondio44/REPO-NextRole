import { useQuery } from '@tanstack/react-query'

import { getLearningPlan } from '@/services/api'
import {
  KNOWLEDGE_LEVEL_LABEL,
  type KnowledgeLevel,
  type LearningCompetencyRecommendation,
  type LearningRecommendation,
} from '@/types/domain'

const RESOURCE_TYPE_LABEL = {
  COURSE: 'Curso',
  TUTORIAL: 'Tutorial',
  DOCUMENTATION: 'Documentación',
  INTERACTIVE: 'Práctica interactiva',
} as const

function priority(score: number) {
  if (score >= 4) return { label: 'Prioridad alta', className: 'bg-red-50 text-red-700 ring-red-100' }
  if (score >= 2) return { label: 'Prioridad media', className: 'bg-amber-50 text-amber-800 ring-amber-100' }
  return { label: 'Prioridad inicial', className: 'bg-sky-50 text-sky-700 ring-sky-100' }
}

function LevelJourney({ competency }: { competency: LearningCompetencyRecommendation }) {
  const currentLabel = KNOWLEDGE_LEVEL_LABEL[competency.currentLevel as KnowledgeLevel]
  const targetLabel = KNOWLEDGE_LEVEL_LABEL[competency.targetLevel as KnowledgeLevel]
  return (
    <div className="mt-3 rounded-xl bg-neutral-50 p-3">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-neutral-700">
        <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-neutral-200">Actual: {currentLabel}</span>
        <span aria-hidden="true" className="text-primary-500">→</span>
        <span className="rounded-full bg-primary-50 px-2.5 py-1 text-primary-700 ring-1 ring-primary-100">Objetivo: {targetLabel}</span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-neutral-600">{competency.learningObjective}</p>
    </div>
  )
}

function ResourceCard({ recommendation, position }: { recommendation: LearningRecommendation; position: number }) {
  const importance = priority(recommendation.priorityScore)
  return (
    <article className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm shadow-neutral-900/5 sm:p-5">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-600 text-sm font-extrabold text-white">
          {position}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary-600">{recommendation.provider}</p>
              <h3 className="mt-1 text-base font-extrabold leading-snug text-neutral-950">{recommendation.title}</h3>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${importance.className}`}>{importance.label}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">{recommendation.description}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-neutral-600">
            <span className="rounded-full bg-neutral-100 px-2.5 py-1">{RESOURCE_TYPE_LABEL[recommendation.resourceType]}</span>
            <span className="rounded-full bg-neutral-100 px-2.5 py-1">{recommendation.languageCode === 'es' ? 'Español' : 'Inglés'}</span>
            {recommendation.isFree && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">Gratuito</span>}
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {recommendation.competencies.map((competency) => (
          <section key={competency.competencyCode} aria-labelledby={`${recommendation.resourceId}-${competency.competencyCode}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 id={`${recommendation.resourceId}-${competency.competencyCode}`} className="text-sm font-bold text-neutral-900">
                {competency.competencyName}
              </h4>
              <span className="text-xs font-semibold text-neutral-500">
                Brecha {competency.gap} · {competency.importance === 'ESSENTIAL' ? 'Esencial' : 'Complementaria'}
              </span>
            </div>
            <LevelJourney competency={competency} />
          </section>
        ))}
      </div>

      <a
        href={recommendation.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Abrir ${recommendation.title} en ${recommendation.provider} (nueva pestaña)`}
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-primary-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none sm:w-auto"
      >
        Ver recurso <span aria-hidden="true" className="ml-2">↗</span>
      </a>
    </article>
  )
}

export function LearningPlanCard({ attemptId, roleId, enabled = true }: {
  attemptId: string | null
  roleId: string | undefined
  enabled?: boolean
}) {
  const planQuery = useQuery({
    queryKey: ['learning-plan', attemptId, roleId],
    queryFn: () => getLearningPlan(attemptId!, roleId!),
    enabled: Boolean(enabled && attemptId && roleId),
    retry: false,
    refetchOnWindowFocus: false,
  })

  const plan = planQuery.data
  const noGaps = plan?.summary.totalGaps === 0
  const catalogGaps = plan?.uncoveredCompetencies.filter((item) => item.reason === 'NO_SUITABLE_RESOURCE') ?? []
  const deferredGaps = plan?.uncoveredCompetencies.filter((item) => item.reason === 'PLAN_LIMIT') ?? []

  return (
    <section aria-labelledby="training-plan-title" className="rounded-2xl border border-neutral-100 bg-neutral-50/80 p-4 shadow-sm shadow-neutral-900/5 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary-600">Próximo paso</p>
          <h2 id="training-plan-title" className="mt-1 text-xl font-extrabold text-neutral-950">Tu plan de formación</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-neutral-600">
            Recursos seleccionados según tus brechas, el nivel requerido y la importancia de cada competencia para este rol.
          </p>
        </div>
        {plan && !noGaps && (
          <span className="rounded-full bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-700 ring-1 ring-primary-100">
            {plan.summary.recommendationCount} recurso{plan.summary.recommendationCount === 1 ? '' : 's'} priorizado{plan.summary.recommendationCount === 1 ? '' : 's'}
          </span>
        )}
      </div>

      {!enabled && (
        <p className="mt-4 rounded-xl bg-white p-4 text-sm text-neutral-600">Completá una evaluación para recibir un plan personalizado.</p>
      )}

      {enabled && planQuery.isLoading && (
        <div className="mt-4 space-y-3" role="status" aria-live="polite">
          <span className="sr-only">Preparando tu plan de formación</span>
          {[0, 1].map((item) => (
            <div key={item} className="animate-pulse rounded-2xl bg-white p-4 motion-reduce:animate-none">
              <div className="h-3 w-24 rounded bg-neutral-200" />
              <div className="mt-3 h-5 w-2/3 rounded bg-neutral-200" />
              <div className="mt-3 h-3 w-full rounded bg-neutral-100" />
              <div className="mt-2 h-3 w-5/6 rounded bg-neutral-100" />
            </div>
          ))}
        </div>
      )}

      {enabled && planQuery.isError && (
        <div className="mt-4 rounded-xl border border-red-100 bg-white p-4" role="alert">
          <p className="font-bold text-neutral-950">No pudimos cargar tu plan de formación</p>
          <p className="mt-1 text-sm text-neutral-600">Tu evaluación y tu diagnóstico siguen guardados. Podés volver a intentarlo.</p>
          <button
            type="button"
            onClick={() => { void planQuery.refetch() }}
            className="mt-3 min-h-11 rounded-xl border border-primary-200 bg-white px-4 py-2 text-sm font-bold text-primary-700 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            Reintentar plan
          </button>
        </div>
      )}

      {plan && noGaps && (
        <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-center" role="status">
          <span aria-hidden="true" className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-xl font-bold text-white">✓</span>
          <p className="mt-3 font-extrabold text-emerald-950">Cumplís los conocimientos esperados para este rol</p>
          <p className="mt-1 text-sm leading-relaxed text-emerald-800">No detectamos brechas técnicas que requieran una recomendación obligatoria en esta evaluación.</p>
        </div>
      )}

      {plan && plan.recommendations.length > 0 && (
        <div className="mt-5 space-y-4">
          {plan.recommendations.map((recommendation, index) => (
            <ResourceCard key={recommendation.resourceId} recommendation={recommendation} position={index + 1} />
          ))}
        </div>
      )}

      {plan && !noGaps && plan.recommendations.length === 0 && (
        <div className="mt-4 rounded-xl bg-white p-4 text-sm text-neutral-600" role="status">
          Todavía no encontramos recursos adecuados para tu nivel. Preferimos no sugerirte contenido que no corresponda.
        </div>
      )}

      {catalogGaps.length > 0 && (
        <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-4">
          <p className="text-sm font-bold text-amber-950">Estamos ampliando el catálogo</p>
          <p className="mt-1 text-xs leading-relaxed text-amber-800">
            Aún no tenemos un recurso verificado para {catalogGaps.map((item) => item.competencyName).join(', ')}. No vamos a recomendarte contenido inadecuado solo para completar la lista.
          </p>
        </div>
      )}

      {deferredGaps.length > 0 && (
        <p className="mt-4 text-xs leading-relaxed text-neutral-500">
          Priorizamos las cinco necesidades más importantes. También podés desarrollar: {deferredGaps.map((item) => item.competencyName).join(', ')}.
        </p>
      )}

      {plan && (
        <p className="mt-4 text-[11px] leading-relaxed text-neutral-500">
          Las recomendaciones son orientativas y no certifican que hayas alcanzado un nivel. Revisamos las fuentes antes de incorporarlas al catálogo.
        </p>
      )}
    </section>
  )
}
