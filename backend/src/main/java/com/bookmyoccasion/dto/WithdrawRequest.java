package com.bookmyoccasion.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class WithdrawRequest {
    private Long venueId;
    private BigDecimal amount;
}
