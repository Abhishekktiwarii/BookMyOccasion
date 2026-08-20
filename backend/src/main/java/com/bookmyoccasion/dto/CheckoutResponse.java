package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CheckoutResponse {
    private BookingDto booking;
    private PaymentDto payment;
    private InvoiceDto invoice;
}
