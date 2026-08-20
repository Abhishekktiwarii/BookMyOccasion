package com.bookmyoccasion.service;

import com.bookmyoccasion.entity.Booking;
import com.bookmyoccasion.enums.BookingStatus;

import java.util.EnumSet;
import java.util.Set;

/**
 * Eligibility for customer reviews and customer photo uploads.
 */
public final class ReviewRules {

    public static final Set<BookingStatus> COMPLETED = EnumSet.of(
            BookingStatus.EVENT_COMPLETED,
            BookingStatus.SETTLED
    );

    private ReviewRules() {
    }

    public static boolean isCompleted(Booking booking) {
        return booking != null && booking.getStatus() != null && COMPLETED.contains(booking.getStatus());
    }

    public static boolean ownsBooking(Booking booking, Long customerId) {
        return booking != null
                && booking.getCustomer() != null
                && customerId != null
                && booking.getCustomer().getId().equals(customerId);
    }

    public static String reviewBlockReason(Booking booking, Long customerId, boolean alreadyReviewed) {
        if (booking == null) {
            return "Booking not found.";
        }
        if (!ownsBooking(booking, customerId)) {
            return "You can only review your own booking.";
        }
        if (!isCompleted(booking)) {
            return "You can review this venue after the event is marked completed.";
        }
        if (alreadyReviewed) {
            return "You have already reviewed this booking.";
        }
        return null;
    }

    public static String photoBlockReason(Booking booking, Long customerId, boolean atLimit) {
        if (booking == null) {
            return "Booking not found.";
        }
        if (!ownsBooking(booking, customerId)) {
            return "You can only upload photos for your own booking.";
        }
        if (!isCompleted(booking)) {
            return "You can upload photos after the event is marked completed.";
        }
        if (atLimit) {
            return "You have reached the photo limit for this booking.";
        }
        return null;
    }
}
