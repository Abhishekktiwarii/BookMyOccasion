package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.BookingStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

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
    private BigDecimal platformCommission;
    private BigDecimal commissionRate;
    private BookingStatus status;
    private LocalDate bookingDate;
    private Instant createdAt;
}
