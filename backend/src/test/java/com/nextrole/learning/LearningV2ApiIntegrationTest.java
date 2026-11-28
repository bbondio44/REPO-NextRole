package com.nextrole.learning;

import com.nextrole.data.AssessmentAttempt;
import com.nextrole.data.AssessmentAttemptRepository;
import com.nextrole.data.AssessmentQuestion;
import com.nextrole.data.AssessmentQuestionRepository;
import com.nextrole.data.AssessmentQuestionnaireVersion;
import com.nextrole.data.AssessmentQuestionnaireVersionRepository;
import com.nextrole.data.LearningResourceCompetencyV2;
import com.nextrole.data.LearningResourceCompetencyV2Repository;
import com.nextrole.data.LearningResourceV2;
import com.nextrole.data.LearningResourceV2Repository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.util.ArrayList;
import java.util.Base64;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@Testcontainers
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class LearningV2ApiIntegrationTest {
    @Container
    static final PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine")
            .withDatabaseName("learning_v2_integration").withUsername("nextrole").withPassword("test_password");

    @DynamicPropertySource
    static void datasource(DynamicPropertyRegistry props) {
        props.add("spring.datasource.url", postgres::getJdbcUrl);
        props.add("spring.datasource.username", postgres::getUsername);
        props.add("spring.datasource.password", postgres::getPassword);
        props.add("nextrole.security.jwt-secret", () -> Base64.getEncoder().encodeToString(new byte[48]));
    }

    @LocalServerPort int port;
    @Autowired TestRestTemplate rest;
    @Autowired AssessmentAttemptRepository attempts;
    @Autowired AssessmentQuestionnaireVersionRepository questionnaireVersions;
    @Autowired AssessmentQuestionRepository questions;
    @Autowired LearningResourceV2Repository resources;
    @Autowired LearningResourceCompetencyV2Repository associations;

    @Test
    @SuppressWarnings("unchecked")
    void returnsAPrioritizedLevelAwarePlanForTheOwnedHistoricalAttempt() {
        HttpHeaders user = register("learning-v2-" + UUID.randomUUID() + "@example.test");
        HttpHeaders other = register("learning-v2-other-" + UUID.randomUUID() + "@example.test");
        List<Map<String, Object>> catalog = catalog(user);
        String attemptId = start(user).get("attemptId").toString();
        saveAllAnswers(user, attemptId, catalog, 0);
        Map<String, Object> completed = complete(user, attemptId);
        AssessmentAttempt attempt = attempts.findById(UUID.fromString(attemptId)).orElseThrow();

        String roleId = "data-analyst-jr";
        String endpoint = learningPath(attemptId, roleId);
        ResponseEntity<Map> response = rest.exchange(url(endpoint), HttpMethod.GET, new HttpEntity<>(user), Map.class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        Map<String, Object> body = response.getBody();
        assertNotNull(body);
        assertEquals(attemptId, body.get("attemptId").toString());
        assertEquals(roleId, body.get("roleId"));
        assertEquals(questionnaireVersions.findById(attempt.questionnaireVersionId).orElseThrow().versionCode,
                body.get("questionnaireVersion"));
        assertEquals(completedRole(completed, roleId).get("displayPercentage").toString(),
                body.get("readinessPercentage"));

        Map<String, Object> summary = (Map<String, Object>) body.get("summary");
        List<Map<String, Object>> recommendations = (List<Map<String, Object>>) body.get("recommendations");
        List<Map<String, Object>> uncovered = (List<Map<String, Object>>) body.get("uncoveredCompetencies");
        assertFalse(recommendations.isEmpty());
        assertTrue(recommendations.size() <= LearningV2Service.RESOURCE_LIMIT);
        assertEquals(recommendations.size(), ((Number) summary.get("recommendationCount")).intValue());

        Set<String> resourceIds = new HashSet<>();
        Set<String> coveredCodes = new HashSet<>();
        List<Integer> priorities = new ArrayList<>();
        for (Map<String, Object> recommendation : recommendations) {
            assertTrue(resourceIds.add(recommendation.get("resourceId").toString()));
            assertTrue(recommendation.get("url").toString().startsWith("https://"));
            assertEquals(Boolean.TRUE, recommendation.get("isFree"));
            assertNotNull(recommendation.get("verifiedAt"));
            priorities.add(((Number) recommendation.get("priorityScore")).intValue());
            List<Map<String, Object>> competencies =
                    (List<Map<String, Object>>) recommendation.get("competencies");
            assertFalse(competencies.isEmpty());
            for (Map<String, Object> competency : competencies) {
                assertTrue(coveredCodes.add(competency.get("competencyCode").toString()));
                assertTrue(((Number) competency.get("gap")).intValue() > 0);
                assertTrue(((Number) competency.get("targetLevel")).intValue()
                        > ((Number) competency.get("currentLevel")).intValue());
            }
        }
        for (int index = 1; index < priorities.size(); index++) {
            assertTrue(priorities.get(index - 1) >= priorities.get(index));
        }
        assertEquals(coveredCodes.size(), ((Number) summary.get("coveredCompetencies")).intValue());
        assertEquals(coveredCodes.size() + uncovered.size(), ((Number) summary.get("totalGaps")).intValue());
        assertTrue(uncovered.stream().allMatch(item -> Set.of("PLAN_LIMIT", "NO_SUITABLE_RESOURCE")
                .contains(item.get("reason").toString())));

        ResponseEntity<Map> foreign = rest.exchange(url(endpoint), HttpMethod.GET, new HttpEntity<>(other), Map.class);
        assertEquals(HttpStatus.NOT_FOUND, foreign.getStatusCode());

        String draftId = start(user).get("attemptId").toString();
        ResponseEntity<Map> draft = rest.exchange(url(learningPath(draftId, roleId)), HttpMethod.GET,
                new HttpEntity<>(user), Map.class);
        assertEquals(HttpStatus.CONFLICT, draft.getStatusCode());
        assertEquals("ATTEMPT_NOT_COMPLETED", draft.getBody().get("code"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void returnsASuccessStateWithoutInventingRecommendationsWhenThereAreNoGaps() {
        HttpHeaders user = register("learning-v2-ready-" + UUID.randomUUID() + "@example.test");
        List<Map<String, Object>> catalog = catalog(user);
        String attemptId = start(user).get("attemptId").toString();
        saveAllAnswers(user, attemptId, catalog, 4);
        complete(user, attemptId);

        ResponseEntity<Map> response = rest.exchange(url(learningPath(attemptId, "frontend-dev-jr")),
                HttpMethod.GET, new HttpEntity<>(user), Map.class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        Map<String, Object> body = response.getBody();
        Map<String, Object> summary = (Map<String, Object>) body.get("summary");
        assertEquals(0, ((Number) summary.get("totalGaps")).intValue());
        assertEquals(List.of(), body.get("recommendations"));
        assertEquals(List.of(), body.get("uncoveredCompetencies"));
    }

    @Test
    void migrationSeedsVerifiedResourcesForEveryCurrentCompetency() {
        AssessmentQuestionnaireVersion current = questionnaireVersions.findFirstByCurrentTrue().orElseThrow();
        Set<String> currentCodes = questions.findByIdQuestionnaireVersionIdOrderByPosition(current.id).stream()
                .map(question -> question.id.competencyCode).collect(Collectors.toSet());
        List<LearningResourceCompetencyV2> mappings = associations.findAll();
        Set<String> mappedCodes = mappings.stream().map(mapping -> mapping.id.competencyCode)
                .collect(Collectors.toSet());

        assertEquals(31, currentCodes.size());
        assertTrue(mappedCodes.containsAll(currentCodes));
        assertTrue(mappings.stream().allMatch(mapping -> mapping.targetLevel > mapping.entryLevelMax));
        Map<String, LearningResourceV2> resourceById = resources.findAll().stream()
                .collect(Collectors.toMap(resource -> resource.id, resource -> resource));
        assertTrue(mappings.stream().allMatch(mapping -> {
            LearningResourceV2 resource = resourceById.get(mapping.id.resourceId);
            return resource != null && resource.active && resource.verifiedAt != null
                    && resource.url.startsWith("https://");
        }));
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> completedRole(Map<String, Object> completed, String roleId) {
        return ((List<Map<String, Object>>) completed.get("results")).stream()
                .filter(result -> roleId.equals(result.get("roleId"))).findFirst().orElseThrow();
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> catalog(HttpHeaders user) {
        Map<String, Object> result = rest.exchange(url("/api/v2/assessment-catalog/current"), HttpMethod.GET,
                new HttpEntity<>(user), Map.class).getBody();
        return (List<Map<String, Object>>) result.get("questions");
    }

    private Map<String, Object> start(HttpHeaders user) {
        return rest.exchange(url("/api/v2/assessment-attempts"), HttpMethod.POST,
                new HttpEntity<>(user), Map.class).getBody();
    }

    private void saveAllAnswers(HttpHeaders user, String attemptId, List<Map<String, Object>> catalog,
                                int level) {
        for (Map<String, Object> question : catalog) {
            HttpHeaders headers = new HttpHeaders(user);
            headers.setContentType(MediaType.APPLICATION_JSON);
            String code = question.get("competencyCode").toString();
            ResponseEntity<Map> response = rest.exchange(
                    url("/api/v2/assessment-attempts/" + attemptId + "/answers/" + code), HttpMethod.PUT,
                    new HttpEntity<>(Map.of("level", level), headers), Map.class);
            assertEquals(HttpStatus.OK, response.getStatusCode());
        }
    }

    private Map<String, Object> complete(HttpHeaders user, String attemptId) {
        ResponseEntity<Map> response = rest.exchange(url("/api/v2/assessment-attempts/" + attemptId + "/complete"),
                HttpMethod.POST, new HttpEntity<>(user), Map.class);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        return response.getBody();
    }

    private HttpHeaders register(String email) {
        Map<String, Object> payload = Map.of("firstName", "Estudiante", "lastName", "Prueba", "email", email,
                "password", "Segura-12345!", "confirmPassword", "Segura-12345!", "acceptTerms", true);
        ResponseEntity<Map> response = rest.postForEntity(url("/api/v1/auth/register"), payload, Map.class);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth((String) response.getBody().get("accessToken"));
        return headers;
    }

    private static String learningPath(String attemptId, String roleId) {
        return "/api/v2/assessment-attempts/" + attemptId + "/learning/" + roleId;
    }

    private String url(String path) {
        return "http://localhost:" + port + path;
    }
}
