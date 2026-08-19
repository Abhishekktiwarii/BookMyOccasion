package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class PartnerDashboardDto {
    private long totalLeads;
    private long pendingLeads;
    private long quotesSent;
    private long bookings;
    private BigDecimal estimatedRevenue;
    private String venueName;
    private long venueCount;
}
