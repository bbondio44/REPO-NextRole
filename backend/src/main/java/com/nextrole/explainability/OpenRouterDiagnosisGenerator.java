package com.nextrole.explainability;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.math.BigDecimal;
import java.io.IOException;
import java.net.ConnectException;
import java.net.SocketException;
import java.net.SocketTimeoutException;
import java.net.UnknownHostException;
import java.net.http.HttpTimeoutException;
import javax.net.ssl.SSLException;

@Component
public class OpenRouterDiagnosisGenerator implements DiagnosisGenerator {
    private static final Logger log = LoggerFactory.getLogger(OpenRouterDiagnosisGenerator.class);
    private final RestClient client;
    private final ExplainabilityProperties properties;
    private final ObjectMapper mapper;

    public OpenRouterDiagnosisGenerator(RestClient explainabilityRestClient, ExplainabilityProperties properties,
                                        ObjectMapper mapper) {
        this.client = explainabilityRestClient;
        this.properties = properties;
        this.mapper = mapper;
    }

    @Override
    public GenerationResult generate(ExplainabilityContext context, ExplainabilityPromptCatalog.PromptResource prompt) {
        String apiKey = properties.getOpenrouterApiKey();
        if (apiKey == null || apiKey.isBlank()) {
            throw new GenerationException(FailureCode.PROVIDER_UNAVAILABLE);
        }
        if (prompt == null || prompt.content() == null || prompt.content().isBlank()) {
            throw new IllegalArgumentException("Configured Explainability prompt is empty");
        }

        long started = System.nanoTime();
        try {
            ResponseEntity<String> response = client.post()
                    .uri(properties.getOpenrouterUrl())
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .header("Authorization", "Bearer " + apiKey)
                    .body(request(context, prompt))
                    .retrieve()
                    .toEntity(String.class);
            long durationMs = elapsedMillis(started);
            return parseResponse(response.getBody(), durationMs, response.getStatusCode().value());
        } catch (RestClientResponseException e) {
            int status = e.getStatusCode().value();
            log.warn("OpenRouter returned HTTP status {}", status);
            long durationMs = elapsedMillis(started);
            if (status == 429) {
                throw new GenerationException(FailureCode.PROVIDER_RATE_LIMITED, durationMs, status, null);
            }
            if (e.getStatusCode().is5xxServerError()) {
                throw new GenerationException(FailureCode.PROVIDER_UNAVAILABLE, durationMs, status, null);
            }
            throw new GenerationException(FailureCode.PROVIDER_HTTP_ERROR, durationMs, status, null);
        } catch (ResourceAccessException e) {
            TransportCategory category = transportCategory(e);
            FailureCode code = category == TransportCategory.TIMEOUT
                    ? FailureCode.PROVIDER_TIMEOUT : FailureCode.PROVIDER_UNAVAILABLE;
            throw new GenerationException(code, elapsedMillis(started), null, category);
        } catch (DiagnosisGenerator.GenerationException e) {
            throw new GenerationException(e.failureCode(),
                    e.durationMs() == null ? elapsedMillis(started) : e.durationMs(),
                    e.providerHttpStatus(), e.transportCategory());
        } catch (Exception e) {
            throw new GenerationException(FailureCode.PROVIDER_ERROR, elapsedMillis(started), null, null);
        }
    }

    private ObjectNode request(ExplainabilityContext context, ExplainabilityPromptCatalog.PromptResource prompt) {
        ObjectNode request = mapper.createObjectNode();
        request.put("model", properties.getModel());
        request.put("stream", false);
        request.put("max_tokens", properties.getMaxOutputTokens());
        request.putObject("response_format").put("type", "json_object");
        request.putObject("provider").put("allow_fallbacks", false);
        var messages = request.putArray("messages");
        messages.addObject().put("role", "system").put("content", prompt.content());
        messages.addObject().put("role", "user").put("content", context.canonicalJson(mapper));
        return request;
    }

    private GenerationResult parseResponse(String body, long durationMs, int providerHttpStatus) {
        if (body == null || body.isBlank()) {
            throw new GenerationException(FailureCode.EMPTY_PROVIDER_CONTENT, durationMs, providerHttpStatus, null);
        }
        try {
            JsonNode response = mapper.readTree(body);
            JsonNode choices = response == null ? null : response.path("choices");
            if (response == null || !response.isObject() || !choices.isArray() || choices.isEmpty()
                    || !choices.get(0).isObject()) throw malformedResponse(durationMs, providerHttpStatus);
            JsonNode choice = choices.get(0);
            JsonNode finishReason = choice.get("finish_reason");
            if (finishReason != null && finishReason.isTextual() && "length".equals(finishReason.textValue())) {
                throw new GenerationException(FailureCode.TRUNCATED_PROVIDER_RESPONSE, durationMs, providerHttpStatus, null);
            }
            JsonNode message = choice.get("message");
            if (message == null || !message.isObject()) throw malformedResponse(durationMs, providerHttpStatus);
            JsonNode content = message.get("content");
            if (content == null || !content.isTextual()) throw malformedResponse(durationMs, providerHttpStatus);
            if (content.textValue().isBlank()) {
                throw new GenerationException(FailureCode.EMPTY_PROVIDER_CONTENT, durationMs, providerHttpStatus, null);
            }
            JsonNode usageNode = response.path("usage");
            Usage usage = usageNode.isObject() ? new Usage(
                    nullableLong(usageNode.get("prompt_tokens")),
                    nullableLong(usageNode.get("completion_tokens")),
                    nullableLong(usageNode.path("completion_tokens_details").get("reasoning_tokens")),
                    nullableDecimal(usageNode.get("cost"))) : null;
            String servedModel = response.path("model").isTextual() ? response.path("model").textValue() : null;
            return new GenerationResult(content.textValue(), properties.getModel(), servedModel,
                    "openrouter", usage, durationMs, providerHttpStatus);
        } catch (GenerationException e) {
            throw e;
        } catch (Exception e) {
            throw new GenerationException(FailureCode.MALFORMED_PROVIDER_RESPONSE, durationMs, providerHttpStatus, null);
        }
    }

    private static Long nullableLong(JsonNode value) {
        return value != null && value.canConvertToLong() ? value.longValue() : null;
    }

    private static BigDecimal nullableDecimal(JsonNode value) {
        return value != null && value.isNumber() ? value.decimalValue() : null;
    }

    private static TransportCategory transportCategory(Throwable error) {
        for (Throwable cause = error; cause != null; cause = cause.getCause()) {
            if (cause instanceof SocketTimeoutException || cause instanceof HttpTimeoutException) return TransportCategory.TIMEOUT;
            if (cause instanceof UnknownHostException) return TransportCategory.DNS;
            if (cause instanceof SSLException) return TransportCategory.TLS;
            if (cause instanceof ConnectException || cause instanceof SocketException) return TransportCategory.CONNECTION;
            if (cause instanceof IOException) return TransportCategory.IO;
        }
        return TransportCategory.OTHER;
    }

    private static long elapsedMillis(long started) {
        return (System.nanoTime() - started) / 1_000_000;
    }

    private static GenerationException malformedResponse(long durationMs, int providerHttpStatus) {
        return new GenerationException(FailureCode.MALFORMED_PROVIDER_RESPONSE, durationMs, providerHttpStatus, null);
    }
}
