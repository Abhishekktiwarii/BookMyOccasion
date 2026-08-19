package com.bookmyoccasion.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class CreateQuoteRequest {

    @NotNull
    private Long leadId;

    @NotNull
    @DecimalMin("1.00")
    private BigDecimal totalAmount;

    private boolean cateringIncluded;
    private boolean decorationIncluded;
    private boolean parkingIncluded;
    private String notes;
    private LocalDate validUntil;
}
