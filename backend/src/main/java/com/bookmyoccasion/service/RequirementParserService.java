package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.CreateEventRequirementRequest;
import com.bookmyoccasion.enums.EventType;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

@Service
public class RequirementParserService {

    private final ObjectMapper objectMapper;
    private final String apiKey;
    private final String model;
    private final boolean enabled;

    public RequirementParserService(
            ObjectMapper objectMapper,
            @Value("${openai.api-key:}") String apiKey,
            @Value("${openai.model:gpt-4o-mini}") String model,
            @Value("${openai.enabled:false}") boolean enabled
    ) {
        this.objectMapper = objectMapper;
        this.apiKey = apiKey;
        this.model = model;
        this.enabled = enabled;
    }

    public boolean isAvailable() {
        return enabled && apiKey != null && !apiKey.isBlank();
    }

    public Optional<CreateEventRequirementRequest> parse(String text) {
        if (!isAvailable()) {
            return Optional.empty();
        }
        try {
            RestClient client = RestClient.builder()
                    .baseUrl("https://api.openai.com/v1")
                    .defaultHeader("Authorization", "Bearer " + apiKey)
                    .build();

            String system = """
                    Convert the user's event venue request into JSON with keys:
                    eventType (WEDDING, ENGAGEMENT, BIRTHDAY, CORPORATE, CONFERENCE, ANNIVERSARY, PARTY, OTHER),
                    city, eventDate (ISO-8601 or null), guestCount, minBudget, maxBudget,
                    facilities (array from: Parking, Catering, AC, Decoration, Rooms, DJ, Outdoor Space),
                    requirements (original cleaned sentence).
                    Budgets are in INR. If a single budget is given, use it as maxBudget and 70% of it as minBudget.
                    Return JSON only.
                    """;

            Map<String, Object> body = Map.of(
                    "model", model,
                    "temperature", 0,
                    "messages", List.of(
                            Map.of("role", "system", "content", system),
                            Map.of("role", "user", "content", text)
                    )
            );

            String response = client.post()
                    .uri("/chat/completions")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(response);
            String content = root.path("choices").path(0).path("message").path("content").asText();
            content = content.replace("```json", "").replace("```", "").trim();
            JsonNode parsed = objectMapper.readTree(content);

            CreateEventRequirementRequest request = new CreateEventRequirementRequest();
            request.setEventType(EventType.valueOf(parsed.path("eventType").asText("OTHER").toUpperCase(Locale.ROOT)));
            request.setCity(parsed.path("city").asText("Pune"));
            String date = parsed.path("eventDate").asText(null);
            request.setEventDate(date == null || date.isBlank() || "null".equals(date) ? LocalDate.now().plusMonths(3) : LocalDate.parse(date));
            request.setGuestCount(parsed.path("guestCount").asInt(200));
            request.setMinBudget(new BigDecimal(parsed.path("minBudget").asText("200000")));
            request.setMaxBudget(new BigDecimal(parsed.path("maxBudget").asText("800000")));
            request.setRequirements(parsed.path("requirements").asText(text));
            List<String> facilities = new ArrayList<>();
            parsed.path("facilities").forEach(node -> facilities.add(node.asText()));
            request.setFacilities(facilities);
            return Optional.of(request);
        } catch (Exception ex) {
            return Optional.empty();
        }
    }
}
