import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { CompetencyAreas } from '@/features/assessment/CompetencyAreas'

describe('CompetencyAreas', () => {
  afterEach(() => cleanup())

  it('shows simple centered area icons without badge frames or role emblems', () => {
    render(<CompetencyAreas />)

    const region = screen.getByRole('region', { name: 'Tus áreas de competencias' })
    expect(within(region).getByText('Descubrí qué habilidades evaluamos en cada área')).toBeInTheDocument()

    const expected = [
      ['Desarrollo', 'development'],
      ['QA y Testing', 'qa'],
      ['Datos', 'data'],
      ['Cloud', 'cloud'],
    ]

    for (const [area, icon] of expected) {
      const card = within(region).getByRole('button', { name: `Conocer más sobre ${area}` })
      const symbol = card.querySelector(`svg[data-area-icon="${icon}"]`)
      expect(card).toHaveAttribute('aria-pressed', 'false')
      expect(card).toHaveClass(`competency-area--${icon}`)
      expect(symbol).toBeInTheDocument()
      expect(symbol).toHaveAttribute('stroke', 'currentColor')
      expect(symbol).toHaveAttribute('stroke-width', '2.75')
      expect(card.querySelector('img')).not.toBeInTheDocument()
      expect(card.querySelector('.competency-area__icon-stage')).toBeInTheDocument()
      expect(within(card).getByText('Conocer más')).toBeInTheDocument()
    }
  })

  it('flips each area independently and returns to its front face on activation', () => {
    render(<CompetencyAreas />)

    const development = screen.getByRole('button', { name: 'Conocer más sobre Desarrollo' })
    const qa = screen.getByRole('button', { name: 'Conocer más sobre QA y Testing' })

    development.focus()
    expect(development).toHaveFocus()
    fireEvent.click(development)

    expect(development).toHaveAttribute('type', 'button')
    expect(development).toHaveAttribute('aria-pressed', 'true')
    expect(development).toHaveAccessibleName('Volver a Desarrollo')
    expect(within(development).getByText('Fundamentos de programación · APIs REST · Desarrollo de interfaces web')).toBeInTheDocument()
    expect(qa).toHaveAttribute('aria-pressed', 'false')
    expect(qa).toHaveAccessibleName('Conocer más sobre QA y Testing')

    fireEvent.click(development)
    expect(development).toHaveAttribute('aria-pressed', 'false')
    expect(development).toHaveAccessibleName('Conocer más sobre Desarrollo')
  })

  it('shows the approved descriptions and examples from the current 31-competency catalog', () => {
    render(<CompetencyAreas />)

    const cards = screen.getAllByRole('button')
    for (const card of cards) fireEvent.click(card)

    expect(screen.getByText('Conocimientos para diseñar, crear e integrar aplicaciones.')).toBeInTheDocument()
    expect(screen.getByText('Prácticas para comprobar el funcionamiento y la calidad del software.')).toBeInTheDocument()
    expect(screen.getByText('Habilidades para preparar, explorar e interpretar información.')).toBeInTheDocument()
    expect(screen.getByText('Conceptos para desplegar y mantener servicios e infraestructura.')).toBeInTheDocument()
    expect(screen.getByText('Diseño de casos de prueba · Ejecución de pruebas · Gestión de defectos')).toBeInTheDocument()
    expect(screen.getByText('Consultas SQL · Limpieza de datos · Dashboards')).toBeInTheDocument()
    expect(screen.getByText('Cloud Computing · Linux · Fundamentos de redes')).toBeInTheDocument()
    expect(screen.getAllByText('Volver')).toHaveLength(4)
    expect(screen.queryByText(/porcentaje|nivel|progreso/i)).not.toBeInTheDocument()
  })
})
