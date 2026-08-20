package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.EventType;
import com.bookmyoccasion.enums.RequirementStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class EventRequirementDto {
    private Long id;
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
    private RequirementStatus status;
    private LocalDateTime createdAt;
}
