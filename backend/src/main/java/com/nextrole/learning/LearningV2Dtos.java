package com.nextrole.learning;

import com.nextrole.data.AssessmentRequirementImportance;
import com.nextrole.data.LearningResourceType;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class LearningV2Dtos {
    private LearningV2Dtos() {}

    public record PlanDto(UUID attemptId, String roleId, String questionnaireVersion, String matrixVersion,
                          String readinessPercentage, SummaryDto summary,
                          List<RecommendationDto> recommendations,
                          List<UncoveredCompetencyDto> uncoveredCompetencies) {}

    public record SummaryDto(int totalGaps, int coveredCompetencies, int recommendationCount) {}

    public record RecommendationDto(String resourceId, String title, String description, String provider,
                                    String url, LearningResourceType resourceType, String languageCode,
                                    boolean isFree, Instant verifiedAt, int priorityScore,
                                    List<CompetencyRecommendationDto> competencies) {}

    public record CompetencyRecommendationDto(String competencyCode, String competencyName,
                                               int currentLevel, int requiredLevel,
                                               AssessmentRequirementImportance importance,
                                               int gap, int priority, int targetLevel,
                                               String learningObjective) {}

    public record UncoveredCompetencyDto(String competencyCode, String competencyName, int currentLevel,
                                         int requiredLevel, AssessmentRequirementImportance importance,
                                         int gap, int priority, String reason) {}
}
