package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.EventType;
import com.bookmyoccasion.enums.QuoteStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter
@Builder
public class BookingSummaryDto {
    private QuoteDto quote;
    private VenueBrief venue;
    private CustomerBrief customer;
    private RequirementBrief requirement;
    private BigDecimal bookingAmount;
    private IncludedServices includedServices;
    private LocalDate quoteValidity;
    private boolean selected;
    private QuoteStatus status;

    @Getter
    @Builder
    public static class VenueBrief {
        private Long id;
        private String name;
        private String city;
        private String area;
        private String address;
        private java.math.BigDecimal rating;
        private Integer reviewCount;
        private String imageUrl;
    }

    @Getter
    @Builder
    public static class CustomerBrief {
        private Long id;
        private String name;
    }

    @Getter
    @Builder
    public static class RequirementBrief {
        private Long id;
        private EventType eventType;
        private String city;
        private LocalDate eventDate;
        private Integer guestCount;
        private BigDecimal minBudget;
        private BigDecimal maxBudget;
        private String requirements;
        private List<String> facilities;
    }

    @Getter
    @Builder
    public static class IncludedServices {
        private boolean catering;
        private boolean decoration;
        private boolean parking;
    }
}
