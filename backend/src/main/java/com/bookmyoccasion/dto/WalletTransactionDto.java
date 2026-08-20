package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.WalletTransactionStatus;
import com.bookmyoccasion.enums.WalletTransactionType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
public class WalletTransactionDto {
    private Long id;
    private Long venueId;
    private String venueName;
    private Long bookingId;
    private BigDecimal amount;
    private WalletTransactionType transactionType;
    private WalletTransactionStatus status;
    private String description;
    private String reference;
    private LocalDateTime createdAt;
}
