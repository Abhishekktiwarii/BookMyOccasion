package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.EventType;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
public class CreateEventRequirementRequest {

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

    private String requirements;

    private List<String> facilities = new ArrayList<>();
}
