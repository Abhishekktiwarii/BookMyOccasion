package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.PaymentStatus;
import com.bookmyoccasion.enums.PaymentType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
public class PaymentDto {
    private Long id;
    private Long bookingId;
    private Long customerId;
    private BigDecimal amount;
    private PaymentType paymentType;
    private PaymentStatus status;
    private String transactionReference;
    private String provider;
    private LocalDateTime createdAt;
}
