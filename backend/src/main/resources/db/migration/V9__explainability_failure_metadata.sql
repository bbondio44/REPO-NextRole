-- Preserve safe diagnostics for the most recent failed attempt.
-- Existing successful diagnoses and their persisted content remain unchanged.

ALTER TABLE explainability_diagnostics
    ADD COLUMN provider_http_status INTEGER,
    ADD COLUMN transport_category VARCHAR(16);

ALTER TABLE explainability_diagnostics
    ADD CONSTRAINT ck_explainability_provider_http_status
        CHECK (provider_http_status IS NULL OR provider_http_status BETWEEN 100 AND 599),
    ADD CONSTRAINT ck_explainability_transport_category
        CHECK (transport_category IS NULL OR transport_category IN ('DNS', 'TLS', 'CONNECTION', 'IO', 'OTHER', 'TIMEOUT')),
    ADD CONSTRAINT ck_explainability_failure_metadata_state
        CHECK ((provider_http_status IS NULL AND transport_category IS NULL) OR status = 'FAILED');
