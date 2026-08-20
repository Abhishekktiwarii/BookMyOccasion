package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class AdminCustomerDetailDto {
    private AdminCustomerDto customer;
    private List<EventRequirementDto> requirements;
    private List<QuoteDto> quotes;
    private List<BookingDto> bookings;
}
