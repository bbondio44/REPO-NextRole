package com.nextrole.explainability;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.InputStream;
import java.util.Properties;

import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;
import org.springframework.test.util.ReflectionTestUtils;

class ExplainabilityPromptConfigurationTest {
    @Test
    void exactV5ResourceMatchesApprovedHashAndContractReference() throws Exception {
        ExplainabilityPromptCatalog.PromptResource prompt = new ExplainabilityPromptCatalog().load("explainability-v5");
        Properties approval = new Properties();
        try (InputStream stream = new ClassPathResource("contracts/explainability-v5.properties").getInputStream()) {
            approval.load(stream);
        }
        assertEquals(approval.getProperty("prompt.sha256"), prompt.sha256());
        assertTrue(approval.getProperty("input.contract").endsWith("models.py#Context"));
        assertTrue(approval.getProperty("input.competency.contract").endsWith("models.py#CompetencyContext"));
        assertTrue(prompt.content().contains("NextRole"));
        assertThrows(IllegalArgumentException.class, () -> new ExplainabilityPromptCatalog().load("unknown-version"));
    }

    @Test
    void v6IsV5WithOnlyTheApprovedPresentationSectionAndVersionTitle() {
        ExplainabilityPromptCatalog catalog = new ExplainabilityPromptCatalog();
        ExplainabilityPromptCatalog.PromptResource base = catalog.load("explainability-v5");
        ExplainabilityPromptCatalog.PromptResource prompt = catalog.load("explainability-v6");

        String presentationSection = "### Presentación del diagnóstico\n\n"
                + "Evitá concentrar distintas ideas en un único párrafo extenso. Organizá las explicaciones en párrafos naturales y de extensión moderada para facilitar la lectura.\n\n"
                + "Utilizá negritas selectivas para destacar las competencias y conceptos más relevantes.\n\n"
                + "Aplicá estas mejoras de presentación una vez definido el contenido del diagnóstico, sin modificar su análisis, profundidad ni conclusiones. No fuerces una cantidad determinada de párrafos ni un párrafo por competencia.\n\n"
                + "Representá los saltos de párrafo mediante líneas en blanco y las negritas mediante marcas Markdown `**...**` dentro de los campos de texto del JSON.\n\n";
        String expected = base.content()
                .replace("# NextRole — Prompt de explicabilidad V5", "# NextRole — Prompt de explicabilidad V6")
                .replace("## Propósito de las secciones", presentationSection + "## Propósito de las secciones");

        assertEquals(expected, prompt.content());
        assertTrue(prompt.content().contains("Buscá una extensión total orientativa de 200–300 palabras."));
        assertEquals("079804EC2BE7CC9286D7652968C6E6C6F912B7B22468962F2F35B415BB47B18D", prompt.sha256());
    }

    @Test
    void optionalProviderSecretDoesNotBlockConfigurationDefaults() {
        ExplainabilityProperties properties = new ExplainabilityProperties();
        assertEquals("openrouter", properties.getProvider());
        assertEquals("baidu/ernie-5.5-flash-preview:free", properties.getModel());
        assertEquals("explainability-v6", properties.getPromptVersion());
        assertEquals("", properties.getOpenrouterApiKey());
        assertEquals(java.time.Duration.ofSeconds(3), properties.getConnectTimeout());
        assertEquals(java.time.Duration.ofSeconds(45), properties.getResponseTimeout());
        assertEquals(5000, properties.getMaxOutputTokens());
        assertEquals(java.time.Duration.ofMinutes(2), properties.getLease());
    }

    @Test
    void restClientRequestFactoryAppliesConfiguredConnectionAndResponseTimeouts() {
        ExplainabilityProperties properties = new ExplainabilityProperties();
        var factory = new ExplainabilityConfiguration().requestFactory(properties);

        assertEquals(3000, ReflectionTestUtils.getField(factory, "connectTimeout"));
        assertEquals(45000, ReflectionTestUtils.getField(factory, "readTimeout"));
        properties.setConnectTimeout(java.time.Duration.ofMillis(800));
        properties.setResponseTimeout(java.time.Duration.ofSeconds(7));
        factory = new ExplainabilityConfiguration().requestFactory(properties);
        assertEquals(800, ReflectionTestUtils.getField(factory, "connectTimeout"));
        assertEquals(7000, ReflectionTestUtils.getField(factory, "readTimeout"));
    }
}
