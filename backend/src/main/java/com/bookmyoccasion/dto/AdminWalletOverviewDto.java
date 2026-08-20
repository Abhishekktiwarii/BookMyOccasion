package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class AdminWalletOverviewDto {
    private BigDecimal heldBalance;
    private BigDecimal availableBalance;
    private BigDecimal releasedBalance;
    private BigDecimal withdrawals;
    private long pendingSettlements;
    private List<VenueWalletRowDto> venues;
}
