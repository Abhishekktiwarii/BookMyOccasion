package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.EventType;
import com.bookmyoccasion.enums.LeadStatus;
import com.bookmyoccasion.enums.QuoteStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class LeadDto {
    private Long id;
    private Long requirementId;
    private Long venueId;
    private String venueName;
    private String venueCity;
    private Long customerId;
    private String customerName;
    private EventType eventType;
    private String city;
    private LocalDate eventDate;
    private Integer guestCount;
    private BigDecimal minBudget;
    private BigDecimal maxBudget;
    private String requirements;
    private List<String> facilities;
    private LeadStatus status;
    private LocalDateTime createdAt;
    private boolean quoted;
    private boolean preferred;
    private Long quoteId;
    private QuoteStatus quoteStatus;
}
