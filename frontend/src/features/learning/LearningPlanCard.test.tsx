import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { LearningPlanCard } from '@/features/learning/LearningPlanCard'
import { getLearningPlan } from '@/services/api'
import type { LearningPlan } from '@/types/domain'

vi.mock('@/services/api', () => ({ getLearningPlan: vi.fn() }))

const plan: LearningPlan = {
  attemptId: 'attempt-1',
  roleId: 'data-analyst-jr',
  questionnaireVersion: 'Q2',
  matrixVersion: 'M1',
  readinessPercentage: '80.0',
  summary: { totalGaps: 3, coveredCompetencies: 2, recommendationCount: 1 },
  recommendations: [{
    resourceId: 'postgresql-tutorial',
    title: 'Tutorial oficial de PostgreSQL',
    description: 'Recorrido práctico por consultas y bases relacionales.',
    provider: 'PostgreSQL',
    url: 'https://www.postgresql.org/docs/current/tutorial.html',
    resourceType: 'TUTORIAL',
    languageCode: 'en',
    isFree: true,
    verifiedAt: '2026-11-28T00:00:00Z',
    priorityScore: 4,
    competencies: [
      {
        competencyCode: 'sql-queries', competencyName: 'Consultas SQL', currentLevel: 1,
        requiredLevel: 3, importance: 'ESSENTIAL', gap: 2, priority: 4, targetLevel: 3,
        learningObjective: 'Practicar consultas, joins y agregaciones.',
      },
      {
        competencyCode: 'database-modeling', competencyName: 'Modelado de bases de datos', currentLevel: 1,
        requiredLevel: 2, importance: 'COMPLEMENTARY', gap: 1, priority: 1, targetLevel: 3,
        learningObjective: 'Comprender tablas, claves y relaciones.',
      },
    ],
  }],
  uncoveredCompetencies: [{
    competencyCode: 'applied-statistics', competencyName: 'Estadística aplicada', currentLevel: 0,
    requiredLevel: 2, importance: 'ESSENTIAL', gap: 2, priority: 4, reason: 'NO_SUITABLE_RESOURCE',
  }],
}

function renderCard(enabled = true) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <LearningPlanCard attemptId="attempt-1" roleId="data-analyst-jr" enabled={enabled} />
    </QueryClientProvider>,
  )
}

describe('LearningPlanCard', () => {
  afterEach(() => { cleanup(); vi.clearAllMocks() })

  it('renders grouped level-aware recommendations with an accessible external action', async () => {
    vi.mocked(getLearningPlan).mockResolvedValue(plan)
    renderCard()

    expect(await screen.findByRole('heading', { name: 'Tutorial oficial de PostgreSQL' })).toBeInTheDocument()
    expect(screen.getByText('1 recurso priorizado')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Consultas SQL' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Modelado de bases de datos' })).toBeInTheDocument()
    expect(screen.getAllByText('Actual: Inicial')).toHaveLength(2)
    expect(screen.getAllByText('Objetivo: Intermedio')).toHaveLength(2)
    expect(screen.getByText('Prioridad alta')).toBeInTheDocument()
    expect(screen.getByText('Inglés')).toBeInTheDocument()
    expect(screen.getByText('Gratuito')).toBeInTheDocument()
    expect(screen.getByText(/Aún no tenemos un recurso verificado para Estadística aplicada/)).toBeInTheDocument()
    const link = screen.getByRole('link', { name: 'Abrir Tutorial oficial de PostgreSQL en PostgreSQL (nueva pestaña)' })
    expect(link).toHaveAttribute('href', plan.recommendations[0].url)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
  })

  it('shows a calm success state when the selected attempt has no gaps', async () => {
    vi.mocked(getLearningPlan).mockResolvedValue({
      ...plan,
      summary: { totalGaps: 0, coveredCompetencies: 0, recommendationCount: 0 },
      recommendations: [],
      uncoveredCompetencies: [],
    })
    renderCard()

    expect(await screen.findByText('Cumplís los conocimientos esperados para este rol')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('keeps an honest empty state when no suitable resource exists', async () => {
    vi.mocked(getLearningPlan).mockResolvedValue({ ...plan, recommendations: [], summary: { ...plan.summary, coveredCompetencies: 0, recommendationCount: 0 } })
    renderCard()

    expect(await screen.findByText(/Preferimos no sugerirte contenido que no corresponda/)).toBeInTheDocument()
    expect(screen.getByText('Estamos ampliando el catálogo')).toBeInTheDocument()
  })

  it('isolates errors and retries only from the explicit action', async () => {
    vi.mocked(getLearningPlan).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(plan)
    renderCard()

    expect(await screen.findByText('No pudimos cargar tu plan de formación')).toBeInTheDocument()
    expect(getLearningPlan).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar plan' }))
    await waitFor(() => expect(getLearningPlan).toHaveBeenCalledTimes(2))
    expect(await screen.findByRole('heading', { name: 'Tutorial oficial de PostgreSQL' })).toBeInTheDocument()
  })

  it('does not request a plan until the assessment context is valid', () => {
    renderCard(false)
    expect(screen.getByText('Completá una evaluación para recibir un plan personalizado.')).toBeInTheDocument()
    expect(getLearningPlan).not.toHaveBeenCalled()
  })
})
