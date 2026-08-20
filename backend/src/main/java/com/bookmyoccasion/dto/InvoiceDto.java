package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.EventType;
import com.bookmyoccasion.enums.PaymentType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class InvoiceDto {
    private Long id;
    private String invoiceNumber;
    private Long bookingId;
    private Long customerId;
    private String customerName;
    private Long venueId;
    private String venueName;
    private EventType eventType;
    private LocalDate eventDate;
    private Integer guestCount;
    private BigDecimal totalAmount;
    private BigDecimal amountPaid;
    private BigDecimal balanceAmount;
    private BigDecimal commission;
    private PaymentType paymentType;
    private String paymentTypeLabel;
    private String status;
    private LocalDateTime issuedAt;
}
