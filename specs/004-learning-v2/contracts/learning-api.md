# Learning V2 API Contract

## GET `/api/v2/assessment-attempts/{attemptId}/learning/{roleId}`

Devuelve un plan de formación calculado para un intento completado propio y un rol V2.

### 200

```json
{
  "attemptId": "uuid",
  "roleId": "data-analyst-jr",
  "questionnaireVersion": "Q2",
  "matrixVersion": "M1",
  "readinessPercentage": "80.0",
  "summary": {
    "totalGaps": 5,
    "coveredCompetencies": 4,
    "recommendationCount": 3
  },
  "recommendations": [
    {
      "resourceId": "postgresql-official-tutorial",
      "title": "Tutorial oficial de PostgreSQL",
      "description": "...",
      "provider": "PostgreSQL",
      "url": "https://www.postgresql.org/docs/current/tutorial.html",
      "resourceType": "DOCUMENTATION",
      "languageCode": "en",
      "isFree": true,
      "verifiedAt": "2026-11-28T00:00:00Z",
      "priorityScore": 4,
      "competencies": [
        {
          "competencyCode": "sql-queries",
          "competencyName": "Consultas SQL",
          "currentLevel": 1,
          "requiredLevel": 3,
          "importance": "ESSENTIAL",
          "gap": 2,
          "priority": 4,
          "targetLevel": 3,
          "learningObjective": "Practicar consultas, relaciones y agregaciones."
        }
      ]
    }
  ],
  "uncoveredCompetencies": []
}
```

### Errors

- `401`: sesión ausente o inválida.
- `404`: intento o rol no visible para la persona autenticada.
- `409 ATTEMPT_NOT_COMPLETED`: intento no completado.
- `409 INCONSISTENT_COMPLETED_ATTEMPT`: faltan resultados persistidos o datos versionados.

El endpoint es idempotente y no escribe estado.
