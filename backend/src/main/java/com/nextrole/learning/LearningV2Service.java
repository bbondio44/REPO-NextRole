package com.nextrole.learning;

import com.nextrole.common.ApiProblem;
import com.nextrole.data.AssessmentRoleResult;
import com.nextrole.data.AssessmentRoleResultId;
import com.nextrole.data.AssessmentRoleResultRepository;
import com.nextrole.data.LearningResourceCompetencyV2;
import com.nextrole.data.LearningResourceCompetencyV2Repository;
import com.nextrole.data.LearningResourceV2;
import com.nextrole.data.LearningResourceV2Repository;
import com.nextrole.skillgap.SkillGapV2Dtos.CompetencyGapDto;
import com.nextrole.skillgap.SkillGapV2Dtos.DiagnosticDto;
import com.nextrole.skillgap.SkillGapV2Service;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import static com.nextrole.learning.LearningV2Dtos.*;

@Service
public class LearningV2Service {
    static final int RESOURCE_LIMIT = 5;

    private final SkillGapV2Service skillGaps;
    private final AssessmentRoleResultRepository roleResults;
    private final LearningResourceV2Repository resources;
    private final LearningResourceCompetencyV2Repository associations;
    private final LearningRecommendationPolicy policy;

    public LearningV2Service(SkillGapV2Service skillGaps, AssessmentRoleResultRepository roleResults,
                             LearningResourceV2Repository resources,
                             LearningResourceCompetencyV2Repository associations,
                             LearningRecommendationPolicy policy) {
        this.skillGaps = skillGaps;
        this.roleResults = roleResults;
        this.resources = resources;
        this.associations = associations;
        this.policy = policy;
    }

    @Transactional(readOnly = true)
    public PlanDto plan(UUID userId, UUID attemptId, String roleId) {
        DiagnosticDto diagnostic = skillGaps.calculate(userId, attemptId, roleId);
        AssessmentRoleResult matching = roleResults.findById(new AssessmentRoleResultId(attemptId, roleId))
                .orElseThrow(LearningV2Service::inconsistentAttempt);

        List<LearningRecommendationPolicy.Need> needs = diagnostic.competencies().stream()
                .filter(competency -> competency.gap() > 0)
                .map(LearningV2Service::need)
                .toList();
        List<String> codes = needs.stream().map(LearningRecommendationPolicy.Need::competencyCode).toList();
        List<LearningResourceCompetencyV2> mappings = codes.isEmpty()
                ? List.of() : associations.findByIdCompetencyCodeIn(codes);
        Map<String, LearningResourceV2> resourceById = resources.findAllById(
                        mappings.stream().map(mapping -> mapping.id.resourceId).distinct().toList()).stream()
                .filter(resource -> resource.active && resource.verifiedAt != null)
                .collect(Collectors.toMap(resource -> resource.id, Function.identity()));
        List<LearningRecommendationPolicy.Candidate> candidates = mappings.stream()
                .filter(mapping -> resourceById.containsKey(mapping.id.resourceId))
                .map(LearningV2Service::candidate)
                .toList();

        LearningRecommendationPolicy.Selection selection = policy.select(needs, candidates, RESOURCE_LIMIT);
        List<RecommendationDto> recommendations = selection.resources().stream()
                .map(selected -> recommendation(selected, resourceById.get(selected.resourceId())))
                .toList();
        List<UncoveredCompetencyDto> uncovered = selection.uncovered().stream()
                .map(item -> uncovered(item.need(), item.reason()))
                .toList();
        int coveredCompetencies = recommendations.stream().mapToInt(item -> item.competencies().size()).sum();

        return new PlanDto(attemptId, roleId, diagnostic.questionnaireVersion(), diagnostic.matrixVersion(),
                matching.displayPercentage.toPlainString(),
                new SummaryDto(needs.size(), coveredCompetencies, recommendations.size()),
                recommendations, uncovered);
    }

    private static LearningRecommendationPolicy.Need need(CompetencyGapDto gap) {
        return new LearningRecommendationPolicy.Need(gap.competencyCode(), gap.competencyName(),
                gap.declaredLevel(), gap.requiredLevel(), gap.importance(), gap.gap());
    }

    private static LearningRecommendationPolicy.Candidate candidate(LearningResourceCompetencyV2 mapping) {
        return new LearningRecommendationPolicy.Candidate(mapping.id.resourceId, mapping.id.competencyCode,
                mapping.entryLevelMin, mapping.entryLevelMax, mapping.targetLevel,
                mapping.learningObjective, mapping.editorialRank);
    }

    private static RecommendationDto recommendation(LearningRecommendationPolicy.SelectedResource selected,
                                                     LearningResourceV2 resource) {
        if (resource == null) throw inconsistentCatalog();
        List<CompetencyRecommendationDto> competencies = selected.competencies().stream().map(item -> {
            var need = item.need();
            var candidate = item.candidate();
            return new CompetencyRecommendationDto(need.competencyCode(), need.competencyName(),
                    need.currentLevel(), need.requiredLevel(), need.importance(), need.gap(), need.priority(),
                    candidate.targetLevel(), candidate.learningObjective());
        }).toList();
        return new RecommendationDto(resource.id, resource.title, resource.description, resource.provider,
                resource.url, resource.resourceType, resource.languageCode, resource.free, resource.verifiedAt,
                selected.priorityScore(), competencies);
    }

    private static UncoveredCompetencyDto uncovered(LearningRecommendationPolicy.Need need, String reason) {
        return new UncoveredCompetencyDto(need.competencyCode(), need.competencyName(), need.currentLevel(),
                need.requiredLevel(), need.importance(), need.gap(), need.priority(), reason);
    }

    private static ApiProblem inconsistentAttempt() {
        return new ApiProblem(HttpStatus.CONFLICT, "INCONSISTENT_COMPLETED_ATTEMPT",
                "La evaluación completada no contiene los datos necesarios para el plan de formación");
    }

    private static ApiProblem inconsistentCatalog() {
        return new ApiProblem(HttpStatus.INTERNAL_SERVER_ERROR, "INCONSISTENT_LEARNING_CATALOG",
                "El catálogo de formación no contiene los datos necesarios");
    }
}
