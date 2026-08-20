package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.EventType;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class CreateEventRequirementRequest {

    private Long customerId;

    @NotNull
    private EventType eventType;

    @NotBlank
    private String city;

    @NotNull
    @FutureOrPresent
    private LocalDate eventDate;

    @NotNull
    @Min(1)
    private Integer guestCount;

    @NotNull
    @Min(0)
    private BigDecimal minBudget;

    @NotNull
    @Min(0)
    private BigDecimal maxBudget;

    @Setter(AccessLevel.NONE)
    private String requirements;

    private List<String> facilities = new ArrayList<>();

    public void setRequirements(String requirements) {
        this.requirements = requirements;
    }

    /**
     * Accepts either a notes string (existing frontend) or a facility array (Phase 2 API).
     */
    @JsonSetter("requirements")
    public void setRequirementsFromJson(JsonNode node) {
        if (node == null || node.isNull()) {
            return;
        }
        if (node.isArray()) {
            List<String> items = new ArrayList<>();
            node.forEach(item -> {
                if (item != null && item.isTextual() && !item.asText().isBlank()) {
                    items.add(item.asText().trim());
                }
            });
            if (facilities == null || facilities.isEmpty()) {
                facilities = items;
            }
            return;
        }
        if (node.isTextual()) {
            this.requirements = node.asText();
        }
    }

    public List<String> resolvedFacilities() {
        if (facilities == null) {
            return List.of();
        }
        return facilities.stream()
                .filter(item -> item != null && !item.isBlank())
                .map(String::trim)
                .distinct()
                .toList();
    }
}
