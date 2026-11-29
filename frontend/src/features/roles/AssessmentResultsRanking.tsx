import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'

import { Card } from '@/components/ui/Card'
import { ASSESSMENT_ROLE_NAME, type AssessmentRoleResult } from '@/types/domain'
import { getRoleVisual } from '@/features/roles/roleVisuals'

import './AssessmentResultsRanking.css'

const RANKING_ROLE_NAME_OVERRIDES: Record<string, string> = {
  'qa-jr': 'QA Tester',
  'cloud-jr': 'Cloud Engineer',
}

function rankingRoleName(roleId: string) {
  return RANKING_ROLE_NAME_OVERRIDES[roleId] ?? getRoleVisual(roleId)?.label ?? ASSESSMENT_ROLE_NAME[roleId] ?? roleId
}

const ROLE_DESCRIPTIONS: Record<string, string> = {
  'backend-dev-jr': 'Construye la lógica, los servicios y las APIs que conectan una aplicación con sus datos.',
  'frontend-dev-jr': 'Diseña y desarrolla las interfaces web que las personas usan e interactúan.',
  'fullstack-dev-jr': 'Trabaja tanto en las interfaces como en los servicios que componen una aplicación.',
  'qa-jr': 'Planifica y ejecuta pruebas para detectar problemas y cuidar la calidad del software.',
  'data-analyst-jr': 'Organiza y analiza datos para encontrar hallazgos que ayuden a tomar decisiones.',
  'cloud-jr': 'Colabora en el despliegue y mantenimiento de aplicaciones e infraestructura en la nube.',
}

interface AssessmentResultsRankingProps {
  attemptId: string
  results: AssessmentRoleResult[]
  showExploreActions?: boolean
}

export function AssessmentResultsRanking({ attemptId, results, showExploreActions = true }: AssessmentResultsRankingProps) {
  const rankedResults = [...results].sort((a, b) => a.rankPosition - b.rankPosition)
  const topResult = rankedResults.find((result) => result.rankPosition === 1) ?? rankedResults[0]
  const secondaryResults = rankedResults.filter((result) => result.rankPosition === 2 || result.rankPosition === 3)
  const featuredIds = new Set([topResult?.roleId, ...secondaryResults.map((result) => result.roleId)])
  const otherResults = rankedResults.filter((result) => !featuredIds.has(result.roleId))

  return (
    <div className="role-ranking space-y-5">
      {topResult && <FeaturedRole result={topResult} attemptId={attemptId} showExploreActions={showExploreActions} />}

      {secondaryResults.length > 0 && (
        <section aria-labelledby="other-matches-heading" className="space-y-3">
          <h2 id="other-matches-heading" className="text-base font-extrabold text-[#12304A] sm:text-lg">Otras buenas coincidencias</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {secondaryResults.map((result) => (
              <RankedRoleCard key={result.roleId} result={result} attemptId={attemptId} showExploreActions={showExploreActions} />
            ))}
          </div>
        </section>
      )}

      {otherResults.length > 0 && (
        <section aria-labelledby="keep-exploring-heading" className="space-y-3">
          <h2 id="keep-exploring-heading" className="text-base font-extrabold text-[#12304A] sm:text-lg">Seguí explorando</h2>
          <div className="space-y-2">
            {otherResults.map((result) => (
              <CompactRoleRow key={result.roleId} result={result} attemptId={attemptId} showExploreActions={showExploreActions} />
            ))}
          </div>
        </section>
      )}

      <p className="border-t border-primary-100 pt-3 text-center text-xs leading-relaxed text-neutral-500">
        Los resultados reflejan tu preparación técnica actual y no constituyen una certificación.
      </p>
    </div>
  )
}

function FeaturedRole({ result, attemptId, showExploreActions }: RoleCardProps) {
  const name = rankingRoleName(result.roleId)
  const style = roleStyle(result.roleId)

  return (
    <Card className="role-ranking__featured" style={style}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="role-ranking__match-label">Tu mejor coincidencia</span>
        <span className="role-ranking__rank">Puesto {result.rankPosition}</span>
      </div>
      <div className="mt-4 flex items-center gap-4 sm:gap-6">
        <RoleSymbol roleId={result.roleId} size="featured" />
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-xl font-extrabold leading-tight text-[#12304A] sm:text-2xl">{name}</h2>
          <p className="mt-2 text-sm font-semibold text-[#334155]">Preparación técnica</p>
          <p className="role-ranking__featured-score">{result.displayPercentage}%</p>
        </div>
      </div>
      <PreparationBar result={result} />
      <p className="mt-3 text-sm leading-relaxed text-[#334155]">{ROLE_DESCRIPTIONS[result.roleId] ?? 'Explorá este perfil profesional y las habilidades que lo acompañan.'}</p>
      {showExploreActions && <ExploreLink result={result} attemptId={attemptId} className="role-ranking__featured-action" />}
    </Card>
  )
}

interface RoleCardProps {
  result: AssessmentRoleResult
  attemptId: string
  showExploreActions: boolean
}

function RankedRoleCard({ result, attemptId, showExploreActions }: RoleCardProps) {
  const name = rankingRoleName(result.roleId)

  return (
    <Card className="role-ranking__secondary" style={roleStyle(result.roleId)}>
      <p className="role-ranking__rank">Puesto {result.rankPosition}</p>
      <RoleSymbol roleId={result.roleId} size="secondary" />
      <h3 className="role-ranking__secondary-name">{name}</h3>
      <p className="mt-2 text-center text-xl font-extrabold leading-none text-[#12304A]">{result.displayPercentage}%</p>
      <p className="mt-1 text-center text-xs text-[#475569]">Preparación técnica</p>
      <PreparationBar result={result} />
      {showExploreActions && <ExploreLink result={result} attemptId={attemptId} className="role-ranking__secondary-action" />}
    </Card>
  )
}

function CompactRoleRow({ result, attemptId, showExploreActions }: RoleCardProps) {
  const name = rankingRoleName(result.roleId)

  return (
    <Card className="role-ranking__row" style={roleStyle(result.roleId)}>
      <RoleSymbol roleId={result.roleId} size="compact" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="role-ranking__rank shrink-0">Puesto {result.rankPosition}</span>
            <h3 className="min-w-0 break-words text-sm font-bold text-[#12304A]">{name}</h3>
          </div>
          <span className="shrink-0 text-sm font-extrabold text-[#12304A]">{result.displayPercentage}%</span>
        </div>
        <PreparationBar result={result} />
      </div>
      {showExploreActions && <ExploreLink result={result} attemptId={attemptId} className="role-ranking__row-action" compact />}
    </Card>
  )
}

function PreparationBar({ result }: { result: AssessmentRoleResult }) {
  const percentage = Number(result.displayPercentage)
  const value = Number.isFinite(percentage) ? Math.min(100, Math.max(0, percentage)) : 0

  return (
    <div
      className="role-ranking__bar mt-2"
      role="progressbar"
      aria-label={`Preparación técnica para ${rankingRoleName(result.roleId)}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <span style={{ width: `${value}%` } as CSSProperties} />
    </div>
  )
}

function ExploreLink({ result, attemptId, className, compact = false }: {
  result: AssessmentRoleResult
  attemptId: string
  className: string
  compact?: boolean
}) {
  return (
    <Link
      className={className}
      to={`/formacion/roles/${encodeURIComponent(result.roleId)}?attemptId=${encodeURIComponent(attemptId)}`}
      aria-label={`Explorar rol ${rankingRoleName(result.roleId)}`}
    >
      {compact ? 'Explorar' : 'Explorar rol'} <span aria-hidden="true">→</span>
    </Link>
  )
}

function roleStyle(roleId: string): CSSProperties {
  const visual = getRoleVisual(roleId)
  return {
    '--role-surface': visual?.backgroundColor ?? '#F0F8FE',
    '--role-accent': visual?.diagnosisColor ?? '#12304A',
  } as CSSProperties
}

function RoleSymbol({ roleId, size }: { roleId: string; size: 'featured' | 'secondary' | 'compact' }) {
  const iconProps = {
    className: `role-symbol role-symbol--${size}`,
    'data-testid': `role-symbol-${roleId}`,
    viewBox: '0 0 64 64',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }

  switch (roleId) {
    case 'backend-dev-jr':
      return <svg {...iconProps}><rect x="12" y="10" width="40" height="44" rx="4" /><path d="M12 24h40M12 39h40M22 17h.01M22 32h.01M22 47h.01M30 17h13M30 32h13M30 47h13" /></svg>
    case 'frontend-dev-jr':
      return <svg {...iconProps}><rect x="8" y="11" width="48" height="42" rx="4" /><path d="M8 23h48M16 17h.01M21 17h.01M26 17h.01m8 15-7 6 7 6m8-12 7 6-7 6" /></svg>
    case 'fullstack-dev-jr':
      return <svg {...iconProps}><path d="m32 9 22 12-22 12-22-12 22-12Z" /><path d="m10 31 22 12 22-12M10 41l22 12 22-12" /></svg>
    case 'qa-jr':
      return <svg {...iconProps}><path d="M32 8 50 15v14c0 12-7 21-18 27-11-6-18-15-18-27V15L32 8Z" /><path d="m22 32 7 7 14-15" /></svg>
    case 'data-analyst-jr':
      return <svg {...iconProps}><path d="M11 53V12M11 53h44M20 45V34h8v11M34 45V25h8v20M48 45V16h7v29M19 27l12-9 9 4 12-11" /></svg>
    case 'cloud-jr':
      return <svg {...iconProps}><path d="M17 30a14 14 0 0 1 27-5h2a10 10 0 0 1 1 20H17a8 8 0 0 1 0-15Z" /><rect x="24" y="39" width="16" height="16" rx="2" /><path d="M28 44h8M28 49h8M32 39v-5" /></svg>
    default:
      return <svg {...iconProps}><circle cx="32" cy="32" r="20" /></svg>
  }
}
