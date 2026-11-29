package com.nextrole.learning;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static com.nextrole.data.AssessmentRequirementImportance.COMPLEMENTARY;
import static com.nextrole.data.AssessmentRequirementImportance.ESSENTIAL;
import static com.nextrole.learning.LearningRecommendationPolicy.NO_SUITABLE_RESOURCE;
import static com.nextrole.learning.LearningRecommendationPolicy.PLAN_LIMIT;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LearningRecommendationPolicyTest {
    private final LearningRecommendationPolicy policy = new LearningRecommendationPolicy();

    @Test
    void ordersByTrainingPriorityAndGroupsTheSameResourceWithoutDuplicates() {
        var sql = need("sql", 1, 3, ESSENTIAL);
        var visualization = need("visualization", 2, 3, ESSENTIAL);
        var scripting = need("scripting", 0, 2, COMPLEMENTARY);

        var result = policy.select(List.of(visualization, scripting, sql), List.of(
                candidate("data-path", "sql", 0, 2, 3, 1),
                candidate("data-path", "visualization", 0, 2, 3, 1),
                candidate("python-path", "scripting", 0, 1, 2, 1)
        ), 5);

        assertEquals(2, result.resources().size());
        assertEquals("data-path", result.resources().get(0).resourceId());
        assertEquals(4, result.resources().get(0).priorityScore());
        assertEquals(List.of("sql", "visualization"), result.resources().get(0).competencies().stream()
                .map(item -> item.need().competencyCode()).toList());
        assertEquals("python-path", result.resources().get(1).resourceId());
        assertTrue(result.uncovered().isEmpty());
    }

    @Test
    void selectsTheResourceThatFitsTheCurrentLevelAndClosestTarget() {
        var initial = need("sql", 0, 3, ESSENTIAL);
        var intermediate = need("api", 2, 3, ESSENTIAL);

        var result = policy.select(List.of(initial, intermediate), List.of(
                candidate("sql-beginner", "sql", 0, 1, 2, 2),
                candidate("sql-advanced", "sql", 2, 3, 4, 1),
                candidate("api-broad", "api", 0, 2, 4, 1),
                candidate("api-focused", "api", 2, 2, 3, 5)
        ), 5);

        assertEquals("sql-beginner", result.resources().get(0).resourceId());
        assertEquals("api-focused", result.resources().get(1).resourceId());
        assertEquals(3, result.resources().get(1).competencies().get(0).candidate().targetLevel());
    }

    @Test
    void reportsNoSuitableResourceInsteadOfRecommendingAnAdvancedOrInactiveLevel() {
        var result = policy.select(List.of(need("sql", 0, 3, ESSENTIAL)), List.of(
                candidate("advanced", "sql", 2, 3, 4, 1),
                candidate("no-progress", "sql", 0, 0, 0, 1)
        ), 5);

        assertTrue(result.resources().isEmpty());
        assertEquals(NO_SUITABLE_RESOURCE, result.uncovered().get(0).reason());
    }

    @Test
    void limitsUniqueResourcesButStillGroupsACompatibleSelectedResource() {
        List<LearningRecommendationPolicy.Need> needs = new ArrayList<>();
        List<LearningRecommendationPolicy.Candidate> candidates = new ArrayList<>();
        for (int index = 0; index < 7; index++) {
            String code = "skill-" + index;
            needs.add(need(code, 0, 2, ESSENTIAL));
            candidates.add(candidate("resource-" + index, code, 0, 1, 2, 1));
        }
        candidates.add(candidate("resource-0", "skill-6", 0, 1, 2, 2));

        var result = policy.select(needs, candidates, 5);

        assertEquals(5, result.resources().size());
        assertEquals(6, result.resources().stream().mapToInt(resource -> resource.competencies().size()).sum());
        assertEquals(1, result.uncovered().size());
        assertEquals(PLAN_LIMIT, result.uncovered().get(0).reason());
    }

    @Test
    void ignoresCompetenciesWithoutGap() {
        var result = policy.select(List.of(
                new LearningRecommendationPolicy.Need("covered", "Covered", 3, 3, ESSENTIAL, 0)
        ), List.of(candidate("resource", "covered", 0, 2, 3, 1)), 5);

        assertTrue(result.resources().isEmpty());
        assertTrue(result.uncovered().isEmpty());
    }

    private static LearningRecommendationPolicy.Need need(String code, int current, int required,
                                                            com.nextrole.data.AssessmentRequirementImportance importance) {
        return new LearningRecommendationPolicy.Need(code, "Competency " + code, current, required,
                importance, Math.max(0, required - current));
    }

    private static LearningRecommendationPolicy.Candidate candidate(String resource, String code,
                                                                      int min, int max, int target, int rank) {
        return new LearningRecommendationPolicy.Candidate(resource, code, min, max, target,
                "Objetivo " + code, rank);
    }
}
