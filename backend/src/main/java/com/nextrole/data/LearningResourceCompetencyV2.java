package com.nextrole.data;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "learning_resource_competencies_v2")
public class LearningResourceCompetencyV2 {
    @EmbeddedId
    public LearningResourceCompetencyV2Id id;

    @Column(name = "entry_level_min", nullable = false)
    public short entryLevelMin;

    @Column(name = "entry_level_max", nullable = false)
    public short entryLevelMax;

    @Column(name = "target_level", nullable = false)
    public short targetLevel;

    @Column(name = "learning_objective", nullable = false)
    public String learningObjective;

    @Column(name = "editorial_rank", nullable = false)
    public short editorialRank;

    public LearningResourceCompetencyV2(LearningResourceCompetencyV2Id id, short entryLevelMin,
                                         short entryLevelMax, short targetLevel,
                                         String learningObjective, short editorialRank) {
        this.id = id;
        this.entryLevelMin = entryLevelMin;
        this.entryLevelMax = entryLevelMax;
        this.targetLevel = targetLevel;
        this.learningObjective = learningObjective;
        this.editorialRank = editorialRank;
    }

    protected LearningResourceCompetencyV2() {}
}
