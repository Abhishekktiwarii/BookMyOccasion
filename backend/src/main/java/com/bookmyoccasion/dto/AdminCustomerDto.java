package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class AdminCustomerDto {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private long requirementCount;
    private long quoteCount;
    private long bookingCount;
    private BigDecimal totalBookingValue;
}
