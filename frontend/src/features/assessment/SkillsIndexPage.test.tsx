import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'

import { SkillsIndexPage } from '@/features/assessment/SkillsIndexPage'
import { getAssessmentHistory, getCurrentAssessmentAttempt } from '@/services/api'
import type { AssessmentAttempt, AssessmentHistoryItem } from '@/types/domain'

vi.mock('@/services/api', () => ({
  createAssessmentAttempt: vi.fn(),
  createAssessmentReevaluation: vi.fn(),
  discardAssessmentAttempt: vi.fn(),
  getAssessmentHistory: vi.fn(),
  getCurrentAssessmentAttempt: vi.fn(),
}))

const draft = {
  attemptId: 'draft-1',
  status: 'DRAFT',
  createdAt: '2026-11-20T10:00:00Z',
  completedAt: null,
  questionnaireVersion: 'Q2',
  matrixVersion: 'M2',
  answeredCount: 1,
  totalQuestions: 4,
  answers: { 'programming-fundamentals': 0 },
  questions: [],
} as AssessmentAttempt

const completed = {
  attemptId: 'completed-1',
  completedAt: '2026-11-22T12:00:00Z',
  questionnaireVersion: 'Q1',
  matrixVersion: 'M1',
  results: [],
} as AssessmentHistoryItem

function renderSkillsIndex() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter><SkillsIndexPage /></MemoryRouter>
    </QueryClientProvider>,
  )
}

const states = [
  { name: 'new user', attempt: null, history: [] },
  { name: 'active draft', attempt: draft, history: [] },
  { name: 'completed history', attempt: null, history: [completed] },
  { name: 'active draft and history', attempt: draft, history: [completed] },
] satisfies Array<{ name: string; attempt: AssessmentAttempt | null; history: AssessmentHistoryItem[] }>

describe('SkillsIndexPage competency areas', () => {
  afterEach(() => cleanup())

  it.each(states)('keeps all four areas available for $name', async ({ attempt, history }) => {
    vi.mocked(getCurrentAssessmentAttempt).mockResolvedValue(attempt)
    vi.mocked(getAssessmentHistory).mockResolvedValue(history)
    renderSkillsIndex()

    const areas = await screen.findByRole('region', { name: 'Tus áreas de competencias' })
    expect(within(areas).getAllByRole('button')).toHaveLength(4)
    expect(screen.queryByRole('link', { name: /historial/i })).not.toBeInTheDocument()
  })

  it('keeps the competency areas visible while assessment state is loading', async () => {
    vi.mocked(getCurrentAssessmentAttempt).mockReturnValue(new Promise(() => {}))
    vi.mocked(getAssessmentHistory).mockReturnValue(new Promise(() => {}))
    renderSkillsIndex()

    expect(await screen.findByRole('region', { name: 'Tus áreas de competencias' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Consultando tu autoevaluación')
  })
})
