package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.EventType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter
@Builder
public class RequestQuotesResponse {
    private Long requirementId;
    private EventType eventType;
    private String city;
    private LocalDate eventDate;
    private Integer guestCount;
    private BigDecimal minBudget;
    private BigDecimal maxBudget;
    private Long preferredVenueId;
    private int leadCount;
    private String confirmationTitle;
    private String confirmationMessage;
    private List<LeadDto> leads;
}
