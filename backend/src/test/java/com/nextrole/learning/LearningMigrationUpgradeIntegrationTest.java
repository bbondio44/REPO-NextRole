package com.nextrole.learning;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import static org.junit.jupiter.api.Assertions.assertEquals;

@Testcontainers
class LearningMigrationUpgradeIntegrationTest {
    @Container
    static final PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Test
    void upgradesFromLearningV8ToCanonicalV10WithoutChangingV8Data() {
        Flyway throughV8 = Flyway.configure()
                .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
                .locations("classpath:db/migration")
                .target("8")
                .load();
        throughV8.migrate();

        JdbcTemplate jdbc = new JdbcTemplate(new DriverManagerDataSource(
                postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword()));
        assertEquals("8", throughV8.info().current().getVersion().getVersion());
        assertEquals(22, jdbc.queryForObject("SELECT count(*) FROM learning_resources_v2", Integer.class));
        assertEquals(0, jdbc.queryForObject(
                "SELECT count(*) FROM information_schema.columns WHERE table_name='explainability_diagnostics' AND column_name='provider_http_status'",
                Integer.class));

        Flyway throughV10 = Flyway.configure()
                .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
                .locations("classpath:db/migration")
                .load();
        throughV10.migrate();

        assertEquals("10", throughV10.info().current().getVersion().getVersion());
        assertEquals(10, jdbc.queryForObject(
                "SELECT count(*) FROM flyway_schema_history WHERE success=true AND version IS NOT NULL",
                Integer.class));
        assertEquals(22, jdbc.queryForObject("SELECT count(*) FROM learning_resources_v2", Integer.class));
        assertEquals(1, jdbc.queryForObject(
                "SELECT count(*) FROM assessment_roles WHERE id='backend-dev-jr' AND name='Backend Developer'",
                Integer.class));
        assertEquals(2, jdbc.queryForObject(
                "SELECT count(*) FROM information_schema.columns WHERE table_name='explainability_diagnostics' AND column_name IN ('provider_http_status','transport_category')",
                Integer.class));
    }
}
