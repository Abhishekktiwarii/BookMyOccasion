package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.BookingStatus;
import com.bookmyoccasion.enums.EventType;
import com.bookmyoccasion.enums.PaymentType;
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
    private EventType eventType;
    private Integer guestCount;
    private BigDecimal bookingAmount;
    private BigDecimal totalVenueValue;
    private BigDecimal amountPaid;
    private BigDecimal balanceAmount;
    private BigDecimal manchCommission;
    private BigDecimal platformCommission;
    private BigDecimal commissionRate;
    private BigDecimal venueHeldAmount;
    private BigDecimal remainingDirectPayment;
    private PaymentType paymentType;
    private String paymentTypeLabel;
    private BookingStatus status;
    private String settlementStatus;
    private LocalDate bookingDate;
    private LocalDateTime createdAt;
    private Long invoiceId;
    private String invoiceNumber;
    private String transactionReference;
    private Boolean reviewed;
}
