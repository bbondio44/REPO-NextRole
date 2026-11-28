package com.nextrole.data;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface LearningResourceCompetencyV2Repository
        extends JpaRepository<LearningResourceCompetencyV2, LearningResourceCompetencyV2Id> {
    List<LearningResourceCompetencyV2> findByIdCompetencyCodeIn(Collection<String> competencyCodes);
}
