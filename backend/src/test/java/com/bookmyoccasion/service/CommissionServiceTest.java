package com.bookmyoccasion.service;

import com.bookmyoccasion.enums.PaymentType;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class CommissionServiceTest {

    private final CommissionService commissionService = new CommissionService("0.08");

    @Test
    void tenPercentPaymentOnSixLakh() {
        CommissionService.Breakdown split = commissionService.breakdown(new BigDecimal("600000"), PaymentType.BOOKING_AMOUNT);
        assertEquals(new BigDecimal("600000.00"), split.venueValue());
        assertEquals(new BigDecimal("60000.00"), split.customerPayment());
        assertEquals(new BigDecimal("48000.00"), split.commission());
        assertEquals(new BigDecimal("12000.00"), split.venueHeld());
        assertEquals(new BigDecimal("540000.00"), split.remainingDirect());
    }

    @Test
    void fullPaymentOnSixLakh() {
        CommissionService.Breakdown split = commissionService.breakdown(new BigDecimal("600000"), PaymentType.FULL_PAYMENT);
        assertEquals(new BigDecimal("600000.00"), split.venueValue());
        assertEquals(new BigDecimal("600000.00"), split.customerPayment());
        assertEquals(new BigDecimal("48000.00"), split.commission());
        assertEquals(new BigDecimal("552000.00"), split.venueHeld());
        assertEquals(new BigDecimal("0.00"), split.remainingDirect());
    }
}
