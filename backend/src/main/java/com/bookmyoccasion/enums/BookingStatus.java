package com.bookmyoccasion.enums;

import java.util.List;

public enum BookingStatus {
    PAYMENT_PENDING,
    CONFIRMED,
    EVENT_COMPLETED,
    CANCELLED,
    SETTLEMENT_PENDING,
    SETTLED;

    public static List<BookingStatus> occupying() {
        return List.of(PAYMENT_PENDING, CONFIRMED, EVENT_COMPLETED, SETTLEMENT_PENDING, SETTLED);
    }

    public static List<BookingStatus> countable() {
        return List.of(CONFIRMED, EVENT_COMPLETED, SETTLEMENT_PENDING, SETTLED);
    }
}
