package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class AdminDashboardDto {
    private long totalVenues;
    private long totalCustomers;
    private long totalPartners;
    private long activeLeads;
    private long totalQuotes;
    private long totalBookings;

    private long venues;
    private long customers;
    private long quotes;
    private long bookings;

    private BigDecimal totalGmv;
    private BigDecimal gmv;
    private BigDecimal platformRevenue;
    private BigDecimal manchRevenue;
    private BigDecimal customerPayments;
    private BigDecimal heldBalance;
    private BigDecimal releasedBalance;
    private BigDecimal availableBalance;
    private BigDecimal withdrawals;

    private AdminInsightsDto insights;
    private List<AdminMonthPointDto> monthly;
    private List<AdminStatusCountDto> bookingStatusCounts;
}
