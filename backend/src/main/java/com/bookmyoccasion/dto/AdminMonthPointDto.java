package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class AdminMonthPointDto {
    private int year;
    private int month;
    private String label;
    private long bookings;
    private BigDecimal gmv;
    private BigDecimal revenue;
}
