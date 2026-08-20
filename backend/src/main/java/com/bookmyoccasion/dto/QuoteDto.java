package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.EventType;
import com.bookmyoccasion.enums.QuoteStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class QuoteDto {
    private Long id;
    private Long leadId;
    private Long venueId;
    private String venueName;
    private String venueCity;
    private String venueImageUrl;
    private Long customerId;
    private String customerName;
    private Long requirementId;
    private EventType eventType;
    private BigDecimal totalAmount;
    private boolean cateringIncluded;
    private boolean decorationIncluded;
    private boolean parkingIncluded;
    private String notes;
    private LocalDate validUntil;
    private QuoteStatus status;
    private LocalDateTime createdAt;
    private LocalDate eventDate;
    private Integer guestCount;
}
