import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { StrictMode } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { RoleFormationPage } from '@/features/explainability/RoleFormationPage'
import { generateDiagnosis, getAssessmentAttempt, getDiagnosis, getLearningPlan, getRoleCatalogEntry, retryDiagnosis } from '@/services/api'
import type { AssessmentAttempt, LearningPlan } from '@/types/domain'

vi.mock('@/services/api', () => ({
  generateDiagnosis: vi.fn(),
  getAssessmentAttempt: vi.fn(),
  getDiagnosis: vi.fn(),
  getLearningPlan: vi.fn(),
  getRoleCatalogEntry: vi.fn(),
  retryDiagnosis: vi.fn(),
}))

const attempt: AssessmentAttempt = {
  attemptId: 'historic-22', status: 'COMPLETED', createdAt: '2026-11-20T10:00:00Z',
  completedAt: '2026-11-20T12:00:00Z', questionnaireVersion: 'Q1', matrixVersion: 'M1',
  answeredCount: 31, totalQuestions: 31, answers: {}, questions: [],
  results: [{ roleId: 'qa-jr', scoreNumerator: '72', scoreDenominator: '1', displayPercentage: '72', rankPosition: 1 }],
}

const diagnosis = {
  currentSituation: 'Tenés una base sólida para el rol.',
  recommendedFocus: 'Profundizar en pruebas de APIs.',
  importanceExplanation: 'Permite verificar servicios.',
  professionalRelevance: 'Se aplica al validar integraciones.',
  highlightedCompetencyIds: ['api-testing'],
}

const success = {
  attemptId: 'historic-22', roleId: 'qa-jr', status: 'SUCCEEDED', roleName: 'QA histórico',
  roleDescription: 'Descripción histórica del rol.', diagnosis, model: 'model', promptVersion: 'v5',
  generatedAt: '2026-11-20T12:30:00Z',
} as const

const emptyLearningPlan: LearningPlan = {
  attemptId: 'historic-22', roleId: 'qa-jr', questionnaireVersion: 'Q1', matrixVersion: 'M1',
  readinessPercentage: '72.0', summary: { totalGaps: 0, coveredCompetencies: 0, recommendationCount: 0 },
  recommendations: [], uncoveredCompetencies: [],
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false }, mutations: { retry: false } } })
  const view = render(
    <QueryClientProvider client={client}>
      <StrictMode>
        <MemoryRouter initialEntries={['/formacion/roles/qa-jr?attemptId=historic-22']}>
          <Routes><Route path="/formacion/roles/:roleId" element={<RoleFormationPage />} /></Routes>
        </MemoryRouter>
      </StrictMode>
    </QueryClientProvider>,
  )
  return { ...view, client }
}

describe('RoleFormationPage', () => {
  beforeEach(() => { vi.mocked(getLearningPlan).mockResolvedValue(emptyLearningPlan) })
  afterEach(() => { cleanup(); vi.clearAllMocks() })

  it('shows deterministic historical header and saved diagnosis without generating again', async () => {
    vi.mocked(getRoleCatalogEntry).mockResolvedValue({ roleId: 'qa-jr', name: 'QA Tester', description: 'Descripción vigente.' })
    vi.mocked(getAssessmentAttempt).mockResolvedValue(attempt)
    vi.mocked(getDiagnosis).mockResolvedValue(success)
    renderPage()

    expect(await screen.findByRole('heading', { name: 'QA Tester' })).toBeInTheDocument()
    expect(await screen.findByText('72%')).toBeInTheDocument()
    expect(screen.queryByText(/Evaluación realizada el/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Cuestionario Q1/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Matriz M1/)).not.toBeInTheDocument()
    expect(screen.queryByText('Autoevaluación declarada; no es una certificación.')).not.toBeInTheDocument()
    const historicalDescription = await screen.findByText('Descripción histórica del rol.')
    expect(historicalDescription).toBeInTheDocument()
    expect(historicalDescription).toHaveClass('text-[15px]')
    expect(screen.getByRole('img', { name: 'Emblema de QA Tester' })).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Porcentaje de preparación' })).toHaveAttribute('aria-valuenow', '72')
    expect(screen.getByRole('heading', { name: 'Tu situación actual' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'En qué deberías enfocarte' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Por qué es importante' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Cómo te acerca al mundo laboral' })).toBeInTheDocument()
    expect(screen.getByText(diagnosis.currentSituation)).toBeInTheDocument()
    expect(document.querySelector('img[aria-hidden="true"]')?.getAttribute('src')).toContain('mascot-pointing')
    expect(document.querySelector('img[aria-hidden="true"]')).toHaveClass('h-24', 'w-24')
    expect(screen.getByRole('heading', { name: 'Tu plan de formación' })).toBeInTheDocument()
    const backLink = screen.getByRole('link', { name: 'Volver' })
    expect(backLink).toHaveAttribute('href', '/roles?attemptId=historic-22')
    backLink.focus()
    expect(document.activeElement).toBe(backLink)
    expect(await screen.findByRole('link', { name: 'Formación' })).toHaveAttribute('aria-current', 'page')
    expect(generateDiagnosis).not.toHaveBeenCalled()
  })

  it('renders V6 paragraph breaks and limited bold safely while preserving plain text', async () => {
    const formattedDiagnosis = {
      ...diagnosis,
      currentSituation: 'Reconocés **estadística aplicada**.\n\nTambién analizás <img src=x onerror=alert(1)> sin etiquetas ejecutables.',
      recommendedFocus: 'Las consultas SQL permiten integrar datos.',
    }
    vi.mocked(getRoleCatalogEntry).mockResolvedValue({ roleId: 'qa-jr', name: 'QA Tester', description: 'Descripción profesional.' })
    vi.mocked(getAssessmentAttempt).mockResolvedValue(attempt)
    vi.mocked(getDiagnosis).mockResolvedValue({ ...success, diagnosis: formattedDiagnosis })
    const { container } = renderPage()

    const section = (await screen.findByRole('heading', { name: 'Tu situación actual' })).parentElement!
    expect(within(section).getByText('estadística aplicada', { selector: 'strong' })).toBeInTheDocument()
    expect(within(section).getAllByText(/./, { selector: 'p' })).toHaveLength(2)
    expect(within(section).getByText(/<img src=x onerror=alert\(1\)>/)).toBeInTheDocument()
    expect(container.querySelector('img[src="x"][onerror], script')).toBeNull()
    expect(screen.getByText('Las consultas SQL permiten integrar datos.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'QA Tester' })).toBeInTheDocument()
  })

  it('starts initial generation once from NOT_STARTED and keeps deterministic content visible', async () => {
    vi.mocked(getRoleCatalogEntry).mockResolvedValue({ roleId: 'qa-jr', name: 'QA Tester', description: 'Rol QA.' })
    vi.mocked(getAssessmentAttempt).mockResolvedValue(attempt)
    vi.mocked(getDiagnosis).mockResolvedValue({ attemptId: 'historic-22', roleId: 'qa-jr', status: 'NOT_STARTED' })
    vi.mocked(generateDiagnosis).mockResolvedValue({ attemptId: 'historic-22', roleId: 'qa-jr', status: 'GENERATING', retryAfterSeconds: 2 })
    renderPage()

    expect(await screen.findByText('Estamos preparando tu diagnóstico')).toBeInTheDocument()
    expect(document.querySelector('img[aria-hidden="true"]')).toHaveClass('motion-safe:animate-pulse', 'motion-reduce:animate-none')
    expect(screen.getByRole('heading', { name: 'QA Tester' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Tu plan de formación' })).toBeInTheDocument()
    expect(await screen.findByText('Cumplís los conocimientos esperados para este rol')).toBeInTheDocument()
    expect(screen.queryByText(diagnosis.currentSituation)).not.toBeInTheDocument()
    await waitFor(() => expect(generateDiagnosis).toHaveBeenCalledTimes(1))
  })

  it('does not send another generation request when the role page remounts', async () => {
    vi.mocked(getRoleCatalogEntry).mockResolvedValue({ roleId: 'qa-jr', name: 'QA', description: 'Rol QA.' })
    vi.mocked(getAssessmentAttempt).mockResolvedValue(attempt)
    vi.mocked(getDiagnosis).mockResolvedValue({ attemptId: 'historic-22', roleId: 'qa-jr', status: 'NOT_STARTED' })
    vi.mocked(generateDiagnosis).mockResolvedValue({ attemptId: 'historic-22', roleId: 'qa-jr', status: 'GENERATING', retryAfterSeconds: 2 })
    const first = renderPage()
    expect(await screen.findByText('Estamos preparando tu diagnóstico')).toBeInTheDocument()
    await waitFor(() => expect(generateDiagnosis).toHaveBeenCalledTimes(1))
    first.unmount()

    render(
      <QueryClientProvider client={first.client}>
        <StrictMode>
          <MemoryRouter initialEntries={['/formacion/roles/qa-jr?attemptId=historic-22']}>
            <Routes><Route path="/formacion/roles/:roleId" element={<RoleFormationPage />} /></Routes>
          </MemoryRouter>
        </StrictMode>
      </QueryClientProvider>,
    )
    expect(await screen.findByText('Estamos preparando tu diagnóstico')).toBeInTheDocument()
    expect(generateDiagnosis).toHaveBeenCalledTimes(1)
    expect(getDiagnosis).toHaveBeenCalled()
  })

  it('only retries a failed diagnosis after the user activates the retry button', async () => {
    vi.mocked(getRoleCatalogEntry).mockResolvedValue({ roleId: 'qa-jr', name: 'QA', description: 'Rol QA.' })
    vi.mocked(getAssessmentAttempt).mockResolvedValue(attempt)
    vi.mocked(getDiagnosis).mockResolvedValue({ attemptId: 'historic-22', roleId: 'qa-jr', status: 'FAILED', failureCode: 'PROVIDER_ERROR', canRetry: true })
    vi.mocked(retryDiagnosis).mockResolvedValue({ attemptId: 'historic-22', roleId: 'qa-jr', status: 'GENERATING', retryAfterSeconds: 2 })
    renderPage()

    expect(await screen.findByText('No pudimos preparar tu diagnóstico')).toBeInTheDocument()
    expect(screen.getByText('Tus resultados están guardados. Podés volver a intentarlo.')).toBeInTheDocument()
    expect(retryDiagnosis).not.toHaveBeenCalled()
    expect(await screen.findByText('Cumplís los conocimientos esperados para este rol')).toBeInTheDocument()
    expect(screen.queryByText(diagnosis.currentSituation)).not.toBeInTheDocument()
    fireEvent.focus(window)
    expect(retryDiagnosis).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Volver a intentar' }))
    await waitFor(() => expect(retryDiagnosis).toHaveBeenCalledTimes(1))
    expect(generateDiagnosis).not.toHaveBeenCalled()
  })

  it('keeps the learning plan separate in diagnosis loading, success and failure states', async () => {
    vi.mocked(getRoleCatalogEntry).mockResolvedValue({ roleId: 'qa-jr', name: 'QA', description: 'Rol QA.' })
    vi.mocked(getAssessmentAttempt).mockResolvedValue(attempt)
    vi.mocked(getDiagnosis).mockResolvedValue({ attemptId: 'historic-22', roleId: 'qa-jr', status: 'NOT_STARTED' })
    vi.mocked(generateDiagnosis).mockResolvedValue({ attemptId: 'historic-22', roleId: 'qa-jr', status: 'GENERATING', retryAfterSeconds: 2 })
    const loading = renderPage()
    const loadingPlan = await screen.findByRole('region', { name: 'Tu plan de formación' })
    expect(loadingPlan).toHaveTextContent('Tu plan de formación')
    expect(await screen.findByText('Cumplís los conocimientos esperados para este rol')).toBeInTheDocument()
    expect(loadingPlan).not.toHaveTextContent(diagnosis.currentSituation)
    loading.unmount()

    vi.clearAllMocks()
    vi.mocked(getRoleCatalogEntry).mockResolvedValue({ roleId: 'qa-jr', name: 'QA', description: 'Rol QA.' })
    vi.mocked(getAssessmentAttempt).mockResolvedValue(attempt)
    vi.mocked(getDiagnosis).mockResolvedValue(success)
    const completed = renderPage()
    expect(await screen.findByText('Cumplís los conocimientos esperados para este rol')).toBeInTheDocument()
    const successPlan = await screen.findByRole('region', { name: 'Tu plan de formación' })
    expect(successPlan).toHaveTextContent('Cumplís los conocimientos esperados para este rol')
    expect(successPlan).not.toHaveTextContent(diagnosis.recommendedFocus)
    completed.unmount()

    vi.clearAllMocks()
    vi.mocked(getRoleCatalogEntry).mockResolvedValue({ roleId: 'qa-jr', name: 'QA', description: 'Rol QA.' })
    vi.mocked(getAssessmentAttempt).mockResolvedValue(attempt)
    vi.mocked(getDiagnosis).mockResolvedValue({ attemptId: 'historic-22', roleId: 'qa-jr', status: 'FAILED', failureCode: 'PROVIDER_ERROR', canRetry: true })
    renderPage()
    expect(await screen.findByText('Cumplís los conocimientos esperados para este rol')).toBeInTheDocument()
    const errorPlan = await screen.findByRole('region', { name: 'Tu plan de formación' })
    expect(errorPlan).toHaveTextContent('Cumplís los conocimientos esperados para este rol')
    expect(errorPlan).not.toHaveTextContent('No pudimos preparar tu diagnóstico')
  })

  it('polls a generating diagnosis and stops visual waiting after two minutes without inventing progress', async () => {
    const nativeSetTimeout = window.setTimeout.bind(window)
    let waitLimitCallback: (() => void) | undefined
    const setTimeoutSpy = vi.spyOn(window, 'setTimeout').mockImplementation((handler, timeout, ...args) => {
      if (timeout === 120_000) {
        waitLimitCallback = handler as () => void
        return 0
      }
      return nativeSetTimeout(handler, timeout, ...args)
    })
    try {
      vi.mocked(getRoleCatalogEntry).mockResolvedValue({ roleId: 'qa-jr', name: 'QA', description: 'Rol QA.' })
      vi.mocked(getAssessmentAttempt).mockResolvedValue(attempt)
      vi.mocked(getDiagnosis).mockResolvedValue({ attemptId: 'historic-22', roleId: 'qa-jr', status: 'GENERATING', retryAfterSeconds: 2 })
      const view = renderPage()
      expect(await screen.findByText('Estamos preparando tu diagnóstico')).toBeInTheDocument()
      await new Promise((resolve) => nativeSetTimeout(resolve, 2_100))
      expect(getDiagnosis).toHaveBeenCalledTimes(2)
      expect(waitLimitCallback).toBeDefined()
      act(() => waitLimitCallback?.())
      expect(screen.getByText('Tu diagnóstico continúa en preparación')).toBeInTheDocument()
      expect(screen.queryByRole('progressbar', { name: /diagnóstico/i })).not.toBeInTheDocument()
      view.unmount()
    } finally {
      setTimeoutSpy.mockRestore()
    }
  })
})
