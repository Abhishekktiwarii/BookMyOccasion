package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.BookingStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class BookingDto {
    private Long id;
    private Long customerId;
    private String customerName;
    private Long venueId;
    private String venueName;
    private String venueCity;
    private Long quoteId;
    private Long eventRequirementId;
    private BigDecimal bookingAmount;
    private BigDecimal manchCommission;
    private BigDecimal platformCommission;
    private BigDecimal commissionRate;
    private BookingStatus status;
    private LocalDate bookingDate;
    private LocalDateTime createdAt;
}
