package com.bookmyoccasion.service;

import com.bookmyoccasion.enums.PaymentType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Single source for Manch commission and customer payment splits.
 * Rate is configured as {@code app.commission-rate} (default 0.08).
 */
@Service
public class CommissionService {

    public static final int SCALE = 2;
    public static final RoundingMode ROUNDING = RoundingMode.HALF_UP;
    private static final BigDecimal BOOKING_PERCENT = new BigDecimal("0.10");

    private final BigDecimal commissionRate;

    public CommissionService(@Value("${app.commission-rate:0.08}") String commissionRate) {
        this.commissionRate = new BigDecimal(commissionRate);
    }

    public BigDecimal rate() {
        return commissionRate;
    }

    public Breakdown breakdown(BigDecimal venueValue, PaymentType paymentType) {
        if (venueValue == null || venueValue.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Venue booking value must be greater than zero.");
        }
        PaymentType type = paymentType == null ? PaymentType.BOOKING_AMOUNT : paymentType;
        BigDecimal value = venueValue.setScale(SCALE, ROUNDING);
        BigDecimal commission = value.multiply(commissionRate).setScale(SCALE, ROUNDING);
        BigDecimal customerPayment = type == PaymentType.FULL_PAYMENT
                ? value
                : value.multiply(BOOKING_PERCENT).setScale(SCALE, ROUNDING);
        BigDecimal remainingDirect = value.subtract(customerPayment).setScale(SCALE, ROUNDING);
        BigDecimal venueHeld = customerPayment.subtract(commission).max(BigDecimal.ZERO).setScale(SCALE, ROUNDING);
        return new Breakdown(value, commissionRate, commission, customerPayment, remainingDirect, venueHeld, type);
    }

    public record Breakdown(
            BigDecimal venueValue,
            BigDecimal commissionRate,
            BigDecimal commission,
            BigDecimal customerPayment,
            BigDecimal remainingDirect,
            BigDecimal venueHeld,
            PaymentType paymentType
    ) {
    }
}
