import { AppShell } from '@/components/layout/AppShell'
import { AssessmentAccessPanel } from '@/features/assessment/AssessmentAccessPanel'
import { CompetencyAreas } from '@/features/assessment/CompetencyAreas'

export function SkillsIndexPage() {
  return (
    <AppShell title="Habilidades" subtitle="Tu autoevaluación técnica">
      <AssessmentAccessPanel showDraftDiscardAction />
      <CompetencyAreas />
    </AppShell>
  )
}
