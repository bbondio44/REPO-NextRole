import { useState } from 'react'

import { Card } from '@/components/ui/Card'

import './CompetencyAreas.css'

const AREAS = [
  {
    id: 'development',
    name: 'Desarrollo',
    description: 'Conocimientos para diseñar, crear e integrar aplicaciones.',
    examples: 'Fundamentos de programación · APIs REST · Desarrollo de interfaces web',
  },
  {
    id: 'qa',
    name: 'QA y Testing',
    description: 'Prácticas para comprobar el funcionamiento y la calidad del software.',
    examples: 'Diseño de casos de prueba · Ejecución de pruebas · Gestión de defectos',
  },
  {
    id: 'data',
    name: 'Datos',
    description: 'Habilidades para preparar, explorar e interpretar información.',
    examples: 'Consultas SQL · Limpieza de datos · Dashboards',
  },
  {
    id: 'cloud',
    name: 'Cloud',
    description: 'Conceptos para desplegar y mantener servicios e infraestructura.',
    examples: 'Cloud Computing · Linux · Fundamentos de redes',
  },
] as const

export function CompetencyAreas() {
  return (
    <Card
      className="competency-areas mt-5 space-y-4 border-primary-100 bg-surface-tint p-4 sm:p-5"
      role="region"
      aria-labelledby="competency-areas-heading"
    >
      <header>
        <h2 id="competency-areas-heading" className="text-base font-extrabold text-[#12304A] sm:text-lg">Tus áreas de competencias</h2>
        <p className="mt-1 text-sm leading-relaxed text-neutral-600">Descubrí qué habilidades evaluamos en cada área</p>
      </header>
      <div className="competency-areas__grid">
        {AREAS.map((area) => <CompetencyAreaCard key={area.id} area={area} />)}
      </div>
    </Card>
  )
}

type CompetencyArea = (typeof AREAS)[number]

function CompetencyAreaCard({ area }: { area: CompetencyArea }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <button
      type="button"
      className={`competency-area competency-area--${area.id}`}
      aria-label={flipped ? `Volver a ${area.name}` : `Conocer más sobre ${area.name}`}
      aria-pressed={flipped}
      onClick={() => setFlipped((value) => !value)}
    >
      <span className={`competency-area__inner${flipped ? ' is-flipped' : ''}`}>
        <span className="competency-area__face competency-area__front" aria-hidden={flipped}>
          <span className="competency-area__icon-stage">
            <AreaIcon area={area.id} />
          </span>
          <span className="competency-area__name">{area.name}</span>
          <span className="competency-area__action">
            Conocer más <FlipIcon />
          </span>
        </span>
        <span className="competency-area__face competency-area__back" aria-hidden={!flipped}>
          <span className="competency-area__back-name">{area.name}</span>
          <span className="competency-area__description">{area.description}</span>
          <span className="competency-area__examples-label">Incluye, por ejemplo</span>
          <span className="competency-area__examples">{area.examples}</span>
          <span className="competency-area__action">
            Volver <FlipIcon />
          </span>
        </span>
      </span>
    </button>
  )
}

function AreaIcon({ area }: { area: CompetencyArea['id'] }) {
  const shared = {
    'data-area-icon': area,
    viewBox: '0 0 64 64',
    'aria-hidden': true as const,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }

  switch (area) {
    case 'development':
      return <svg {...shared}><path d="m24 22-12 10 12 10M40 22l12 10-12 10M36 17l-8 30" /></svg>
    case 'qa':
      return <svg {...shared}><path d="M32 9 49 16v13c0 12-7 20-17 26-10-6-17-14-17-26V16L32 9Z" /><path d="m23 31 6 6 13-14" /></svg>
    case 'data':
      return <svg {...shared}><ellipse cx="32" cy="15" rx="19" ry="7" /><path d="M13 15v34c0 4 9 8 19 8s19-4 19-8V15M13 26c0 4 9 8 19 8s19-4 19-8M13 38c0 4 9 8 19 8s19-4 19-8" /></svg>
    case 'cloud':
      return <svg {...shared}><path d="M19 45h28a10 10 0 0 0 1-20 16 16 0 0 0-30-3 12 12 0 0 0 1 23Z" /></svg>
  }
}

function FlipIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M7.4 6.2 5.7 4.5 4 6.2M5.8 4.8v4.1a4.5 4.5 0 0 0 4.5 4.5h4.1M12.6 13.8l1.7 1.7 1.7-1.7M14.2 15.2v-4.1a4.5 4.5 0 0 0-4.5-4.5H5.6" />
    </svg>
  )
}
