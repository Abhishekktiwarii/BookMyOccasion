package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class VenueWalletRowDto {
    private Long venueId;
    private String venueName;
    private String city;
    private BigDecimal heldBalance;
    private BigDecimal availableBalance;
    private BigDecimal totalWithdrawn;
}
