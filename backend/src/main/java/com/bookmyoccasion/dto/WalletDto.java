package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class WalletDto {
    private BigDecimal availableBalance;
    private BigDecimal heldBalance;
    private BigDecimal totalEarned;
    private BigDecimal totalWithdrawn;
    private List<VenueSlice> venues;
    private List<WalletTransactionDto> recentTransactions;

    @Getter
    @Builder
    public static class VenueSlice {
        private Long venueId;
        private String venueName;
        private BigDecimal availableBalance;
        private BigDecimal heldBalance;
        private BigDecimal totalWithdrawn;
    }
}
