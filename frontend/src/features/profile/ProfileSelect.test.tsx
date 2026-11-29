import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ProfileSelect } from '@/features/profile/ProfileSelect'

const formationOptions = [
  'Ingeniería en Informática',
  'Licenciatura en Sistemas',
  'Tecnicatura en Desarrollo de Software o Programación',
]

function renderSelect(props: Partial<React.ComponentProps<typeof ProfileSelect>> = {}) {
  const onChange = props.onChange ?? vi.fn()
  const result = render(
    <ProfileSelect
      id="career"
      labelId="career-label"
      ariaLabel="¿Cuál es tu formación?"
      value=""
      options={formationOptions}
      placeholder="Seleccioná tu formación"
      searchable
      onChange={onChange}
      {...props}
    />,
  )
  return { ...result, onChange }
}

describe('ProfileSelect', () => {
  afterEach(() => cleanup())

  it('filters formation options without case or accent sensitivity and selects one result', () => {
    const { onChange } = renderSelect()
    const combobox = screen.getByRole('combobox', { name: '¿Cuál es tu formación?' })

    fireEvent.click(combobox)
    fireEvent.change(combobox, { target: { value: 'INGENIERIA EN INFORMATICA' } })

    const option = screen.getByRole('option', { name: 'Ingeniería en Informática' })
    expect(option).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Licenciatura en Sistemas' })).not.toBeInTheDocument()
    fireEvent.click(option)

    expect(onChange).toHaveBeenCalledWith('Ingeniería en Informática')
    expect(combobox).toHaveAttribute('aria-expanded', 'false')
  })

  it('supports arrow-key navigation and Enter selection without a search field', () => {
    const onChange = vi.fn()
    renderSelect({ searchable: false, onChange, options: ['Primera opción', 'Segunda opción'] })
    const combobox = screen.getByRole('combobox', { name: '¿Cuál es tu formación?' })

    fireEvent.keyDown(combobox, { key: 'ArrowDown' })
    expect(combobox).toHaveAttribute('aria-expanded', 'true')
    fireEvent.keyDown(combobox, { key: 'ArrowDown' })
    fireEvent.keyDown(combobox, { key: 'Enter' })

    expect(onChange).toHaveBeenCalledWith('Segunda opción')
    expect(combobox).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes with Escape and when interacting outside the menu', () => {
    renderSelect()
    const combobox = screen.getByRole('combobox', { name: '¿Cuál es tu formación?' })

    fireEvent.click(combobox)
    fireEvent.keyDown(combobox, { key: 'Escape' })
    expect(combobox).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(combobox)
    fireEvent.pointerDown(document.body)
    expect(combobox).toHaveAttribute('aria-expanded', 'false')
  })

  it('keeps a long current value visible and identifies it as selected', () => {
    const value = 'Tecnicatura en Desarrollo de Software o Programación'
    renderSelect({ value })
    const combobox = screen.getByRole('combobox', { name: '¿Cuál es tu formación?' })

    expect(combobox).toHaveValue(value)
    fireEvent.click(combobox)
    expect(screen.getByRole('option', { name: value })).toHaveAttribute('aria-selected', 'true')
  })
})
