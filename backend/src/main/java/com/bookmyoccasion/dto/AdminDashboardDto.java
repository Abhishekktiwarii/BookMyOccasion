package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class AdminDashboardDto {
    private long totalVenues;
    private long totalCustomers;
    private long totalPartners;
    private long activeLeads;
    private long totalQuotes;
    private long totalBookings;
    private BigDecimal totalGmv;
    private BigDecimal platformRevenue;
}
