package com.nextrole.data;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class LearningResourceCompetencyV2Id implements Serializable {
    @Column(name = "resource_id", length = 100)
    public String resourceId;

    @Column(name = "competency_code", length = 100)
    public String competencyCode;

    protected LearningResourceCompetencyV2Id() {}

    public LearningResourceCompetencyV2Id(String resourceId, String competencyCode) {
        this.resourceId = resourceId;
        this.competencyCode = competencyCode;
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) return true;
        if (!(other instanceof LearningResourceCompetencyV2Id that)) return false;
        return Objects.equals(resourceId, that.resourceId)
                && Objects.equals(competencyCode, that.competencyCode);
    }

    @Override
    public int hashCode() {
        return Objects.hash(resourceId, competencyCode);
    }
}
