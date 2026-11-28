package com.nextrole.learning;

import com.nextrole.data.AssessmentRequirementImportance;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class LearningRecommendationPolicy {
    public static final String NO_SUITABLE_RESOURCE = "NO_SUITABLE_RESOURCE";
    public static final String PLAN_LIMIT = "PLAN_LIMIT";

    public record Need(String competencyCode, String competencyName, int currentLevel, int requiredLevel,
                       AssessmentRequirementImportance importance, int gap) {
        public int priority() {
            int weight = importance == AssessmentRequirementImportance.ESSENTIAL ? 2 : 1;
            return Math.max(0, gap) * weight;
        }
    }

    public record Candidate(String resourceId, String competencyCode, int entryLevelMin, int entryLevelMax,
                            int targetLevel, String learningObjective, int editorialRank) {}

    public record SelectedCompetency(Need need, Candidate candidate) {}

    public record SelectedResource(String resourceId, int priorityScore,
                                   List<SelectedCompetency> competencies) {}

    public record UncoveredNeed(Need need, String reason) {}

    public record Selection(List<SelectedResource> resources, List<UncoveredNeed> uncovered) {}

    public Selection select(List<Need> needs, List<Candidate> candidates, int resourceLimit) {
        if (resourceLimit < 1) throw new IllegalArgumentException("resourceLimit must be positive");

        List<Need> orderedNeeds = needs.stream()
                .filter(need -> need.gap() > 0)
                .sorted(Comparator.comparingInt(Need::priority).reversed()
                        .thenComparing(Comparator.comparingInt(Need::gap).reversed())
                        .thenComparingInt(need -> need.importance() == AssessmentRequirementImportance.ESSENTIAL ? 0 : 1)
                        .thenComparing(Need::competencyCode))
                .toList();

        Map<String, List<Candidate>> candidatesByCompetency = candidates.stream()
                .collect(java.util.stream.Collectors.groupingBy(Candidate::competencyCode));
        Map<String, List<SelectedCompetency>> selected = new LinkedHashMap<>();
        List<UncoveredNeed> uncovered = new ArrayList<>();

        for (Need need : orderedNeeds) {
            List<Candidate> valid = candidatesByCompetency.getOrDefault(need.competencyCode(), List.of()).stream()
                    .filter(candidate -> need.currentLevel() >= candidate.entryLevelMin())
                    .filter(candidate -> need.currentLevel() <= candidate.entryLevelMax())
                    .filter(candidate -> candidate.targetLevel() > need.currentLevel())
                    .sorted(candidateComparator(need))
                    .toList();
            if (valid.isEmpty()) {
                uncovered.add(new UncoveredNeed(need, NO_SUITABLE_RESOURCE));
                continue;
            }

            Candidate chosen = valid.get(0);
            if (!selected.containsKey(chosen.resourceId()) && selected.size() >= resourceLimit) {
                chosen = valid.stream().filter(candidate -> selected.containsKey(candidate.resourceId()))
                        .findFirst().orElse(null);
            }
            if (chosen == null) {
                uncovered.add(new UncoveredNeed(need, PLAN_LIMIT));
                continue;
            }
            selected.computeIfAbsent(chosen.resourceId(), ignored -> new ArrayList<>())
                    .add(new SelectedCompetency(need, chosen));
        }

        List<SelectedResource> resources = selected.entrySet().stream()
                .map(entry -> new SelectedResource(entry.getKey(), entry.getValue().stream()
                        .mapToInt(item -> item.need().priority()).max().orElse(0), List.copyOf(entry.getValue())))
                .toList();
        return new Selection(resources, List.copyOf(uncovered));
    }

    private static Comparator<Candidate> candidateComparator(Need need) {
        return Comparator.comparingInt((Candidate candidate) -> candidate.targetLevel() >= need.requiredLevel() ? 0 : 1)
                .thenComparingInt(candidate -> Math.abs(candidate.targetLevel() - need.requiredLevel()))
                .thenComparingInt(Candidate::editorialRank)
                .thenComparing(Candidate::resourceId);
    }
}
