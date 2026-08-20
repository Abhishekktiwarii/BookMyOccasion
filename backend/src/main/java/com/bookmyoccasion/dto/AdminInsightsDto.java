package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class AdminInsightsDto {
    private String mostActiveCity;
    private String mostBookedVenue;
    private BigDecimal averageBookingValue;
    private BigDecimal averageQuoteValue;
    private BigDecimal leadToQuotePercent;
    private BigDecimal quoteToBookingPercent;
    private boolean enoughData;
    private String message;
}
