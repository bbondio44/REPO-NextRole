package com.nextrole.explainability;

import java.math.BigDecimal;

/** Provider boundary for generating one raw structured diagnosis from the approved context and prompt. */
public interface DiagnosisGenerator {
    GenerationResult generate(ExplainabilityContext context, ExplainabilityPromptCatalog.PromptResource prompt);

    record GenerationResult(String rawResponse, String modelRequested, String modelServed,
                            String provider, Usage usage, Long durationMs, Integer providerHttpStatus) {
        public GenerationResult(String rawResponse, String modelRequested, String modelServed,
                                String provider, Usage usage, Long durationMs) {
            this(rawResponse, modelRequested, modelServed, provider, usage, durationMs, null);
        }

        public GenerationResult {
            if (rawResponse == null) throw new IllegalArgumentException("rawResponse is required");
            if (modelRequested == null || modelRequested.isBlank()) {
                throw new IllegalArgumentException("modelRequested is required");
            }
            if (provider == null || provider.isBlank()) throw new IllegalArgumentException("provider is required");
        }
    }

    /** Null fields mean that the provider did not report that metric. */
    record Usage(Long inputTokens, Long outputTokens, Long reasoningTokens, BigDecimal cost) {}

    enum FailureCode {
        PROVIDER_ERROR,
        PROVIDER_UNAVAILABLE,
        PROVIDER_TIMEOUT,
        PROVIDER_RATE_LIMITED,
        PROVIDER_HTTP_ERROR,
        MALFORMED_PROVIDER_RESPONSE,
        EMPTY_PROVIDER_CONTENT,
        TRUNCATED_PROVIDER_RESPONSE,
        INVALID_PROVIDER_RESPONSE,
        INVALID_DIAGNOSIS_JSON,
        INVALID_DIAGNOSIS_SCHEMA,
        INVALID_COMPETENCY_REFERENCE
    }

    enum TransportCategory { DNS, TLS, CONNECTION, IO, OTHER, TIMEOUT }

    final class GenerationException extends RuntimeException {
        private final FailureCode failureCode;
        private final Long durationMs;
        private final Integer providerHttpStatus;
        private final TransportCategory transportCategory;

        public GenerationException(FailureCode failureCode) {
            this(failureCode, null, null, null);
        }

        public GenerationException(FailureCode failureCode, Long durationMs, Integer providerHttpStatus,
                                   TransportCategory transportCategory) {
            super(failureCode.name());
            this.failureCode = failureCode;
            this.durationMs = durationMs;
            this.providerHttpStatus = providerHttpStatus;
            this.transportCategory = transportCategory;
        }

        public FailureCode failureCode() { return failureCode; }
        public Long durationMs() { return durationMs; }
        public Integer providerHttpStatus() { return providerHttpStatus; }
        public TransportCategory transportCategory() { return transportCategory; }
    }
}
