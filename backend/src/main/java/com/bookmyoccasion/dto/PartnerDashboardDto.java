package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class PartnerDashboardDto {
    private long totalLeads;
    private long pendingLeads;
    private long newLeads;
    private long activeLeads;
    private long quotesSent;
    private long bookings;
    private BigDecimal estimatedRevenue;
    private String venueName;
    private long venueCount;
    private List<LeadDto> recentLeads;
    private BigDecimal availableBalance;
    private BigDecimal heldBalance;
    private BigDecimal totalEarned;
}
