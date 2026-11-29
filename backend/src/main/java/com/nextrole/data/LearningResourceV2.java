package com.nextrole.data;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "learning_resources_v2")
public class LearningResourceV2 {
    @Id
    @Column(name = "id", length = 100)
    public String id;

    @Column(name = "title", nullable = false, length = 250)
    public String title;

    @Column(name = "description", nullable = false)
    public String description;

    @Column(name = "provider", nullable = false, length = 160)
    public String provider;

    @Column(name = "url", nullable = false, length = 800)
    public String url;

    @Enumerated(EnumType.STRING)
    @Column(name = "resource_type", nullable = false, length = 40)
    public LearningResourceType resourceType;

    @Column(name = "language_code", nullable = false, length = 10)
    public String languageCode;

    @Column(name = "is_free", nullable = false)
    public boolean free;

    @Column(name = "active", nullable = false)
    public boolean active;

    @Column(name = "verified_at")
    public Instant verifiedAt;

    public LearningResourceV2(String id, String title, String description, String provider, String url,
                              LearningResourceType resourceType, String languageCode, boolean free,
                              boolean active, Instant verifiedAt) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.provider = provider;
        this.url = url;
        this.resourceType = resourceType;
        this.languageCode = languageCode;
        this.free = free;
        this.active = active;
        this.verifiedAt = verifiedAt;
    }

    protected LearningResourceV2() {}
}
