package com.nextrole.learning;

import com.nextrole.auth.CurrentUser;
import com.nextrole.learning.LearningV2Dtos.PlanDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v2/assessment-attempts/{attemptId}/learning")
public class LearningV2Controller {
    private final LearningV2Service service;

    public LearningV2Controller(LearningV2Service service) {
        this.service = service;
    }

    @GetMapping("/{roleId}")
    public PlanDto plan(@PathVariable UUID attemptId, @PathVariable String roleId) {
        return service.plan(CurrentUser.id(), attemptId, roleId);
    }
}
