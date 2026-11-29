import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'

import { AssessmentResultsRanking } from '@/features/roles/AssessmentResultsRanking'
import type { AssessmentRoleResult } from '@/types/domain'

const results: AssessmentRoleResult[] = [
  { roleId: 'qa-jr', scoreNumerator: '81', scoreDenominator: '1', displayPercentage: '81', rankPosition: 1 },
  { roleId: 'data-analyst-jr', scoreNumerator: '75', scoreDenominator: '1', displayPercentage: '75', rankPosition: 2 },
]

const allRoleResults: AssessmentRoleResult[] = [
  { roleId: 'backend-dev-jr', scoreNumerator: '91', scoreDenominator: '1', displayPercentage: '91', rankPosition: 1 },
  { roleId: 'frontend-dev-jr', scoreNumerator: '82', scoreDenominator: '1', displayPercentage: '82', rankPosition: 2 },
  { roleId: 'fullstack-dev-jr', scoreNumerator: '73', scoreDenominator: '1', displayPercentage: '73', rankPosition: 3 },
  { roleId: 'qa-jr', scoreNumerator: '64', scoreDenominator: '1', displayPercentage: '64', rankPosition: 4 },
  { roleId: 'data-analyst-jr', scoreNumerator: '55', scoreDenominator: '1', displayPercentage: '55', rankPosition: 5 },
  { roleId: 'cloud-jr', scoreNumerator: '46', scoreDenominator: '1', displayPercentage: '46', rankPosition: 6 },
]

describe('AssessmentResultsRanking explainability navigation', () => {
  afterEach(() => cleanup())

  it.each(['current-attempt', 'historical-attempt'])('opens Formation directly with the %s identifier', (attemptId) => {
    render(<MemoryRouter><AssessmentResultsRanking attemptId={attemptId} results={results} /></MemoryRouter>)

    expect(screen.getAllByRole('link', { name: /Explorar rol/ })[0]).toHaveAttribute(
      'href',
      `/formacion/roles/qa-jr?attemptId=${attemptId}`,
    )
    expect(screen.getAllByRole('link', { name: /Explorar rol/ })[0]).toHaveTextContent('Explorar rol')
  })

  it('uses a distinct simple symbol for every role while preserving ranks and percentages', () => {
    render(<MemoryRouter><AssessmentResultsRanking attemptId="historical" results={allRoleResults} /></MemoryRouter>)

    const expectedColors: Record<string, { surface: string; accent: string }> = {
      'backend-dev-jr': { surface: '#E8F4FC', accent: '#0065BE' },
      'frontend-dev-jr': { surface: '#F5EBFC', accent: '#6B209E' },
      'fullstack-dev-jr': { surface: '#E5F8F8', accent: '#007B89' },
      'qa-jr': { surface: '#FFF3E1', accent: '#B95408' },
      'data-analyst-jr': { surface: '#F0F8E5', accent: '#397A20' },
      'cloud-jr': { surface: '#EAF0F5', accent: '#3C5978' },
    }
    for (const result of allRoleResults) {
      const symbol = screen.getByTestId(`role-symbol-${result.roleId}`)
      expect(symbol).toBeInTheDocument()
      expect(symbol).toHaveAttribute('viewBox', '0 0 64 64')
      expect(symbol).toHaveAttribute('stroke-width', '2.5')
      const surface = symbol.closest('.role-ranking__featured, .role-ranking__secondary, .role-ranking__row')
      expect(surface).toHaveStyle({
        '--role-surface': expectedColors[result.roleId].surface,
        '--role-accent': expectedColors[result.roleId].accent,
      })
      expect(screen.getByText(`${result.displayPercentage}%`)).toBeInTheDocument()
      expect(screen.getByText(`Puesto ${result.rankPosition}`)).toBeInTheDocument()
    }
    expect(document.querySelectorAll('.role-ranking img')).toHaveLength(0)
    expect(screen.getByTestId('role-symbol-backend-dev-jr')).toHaveClass('role-symbol--featured')
    expect(screen.getByTestId('role-symbol-frontend-dev-jr')).toHaveClass('role-symbol--secondary')
    expect(screen.getByTestId('role-symbol-cloud-jr')).toHaveClass('role-symbol--compact')
    expect(screen.getByRole('heading', { name: 'Seguí explorando' })).toBeInTheDocument()
  })

  it('uses the six approved professional names in ranking cards and accessible actions', () => {
    render(<MemoryRouter><AssessmentResultsRanking attemptId="current" results={allRoleResults} /></MemoryRouter>)

    const names: Record<string, string> = {
      'backend-dev-jr': 'Backend Developer',
      'frontend-dev-jr': 'Frontend Developer',
      'fullstack-dev-jr': 'Full Stack Developer',
      'qa-jr': 'QA Tester',
      'data-analyst-jr': 'Data Analyst',
      'cloud-jr': 'Cloud Engineer',
    }
    for (const result of allRoleResults) {
      const name = names[result.roleId]
      expect(screen.getByRole('heading', { name })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: `Explorar rol ${name}` })).toBeInTheDocument()
      expect(screen.getByRole('progressbar', { name: `Preparaci\u00f3n t\u00e9cnica para ${name}` })).toBeInTheDocument()
    }
    expect(screen.getByRole('heading', { name: 'Segu\u00ed explorando' })).toBeInTheDocument()
  })

})
