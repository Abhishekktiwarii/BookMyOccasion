package com.bookmyoccasion.service;

import com.bookmyoccasion.entity.Booking;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.enums.BookingStatus;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class ReviewRulesTest {

    @Test
    void allowsCompletedOwnedBooking() {
        assertNull(ReviewRules.reviewBlockReason(booking(3L, BookingStatus.EVENT_COMPLETED), 3L, false));
        assertNull(ReviewRules.reviewBlockReason(booking(3L, BookingStatus.SETTLED), 3L, false));
    }

    @Test
    void rejectsUncompletedDuplicateAndForeignBookings() {
        assertEquals("You can review this venue after the event is marked completed.",
                ReviewRules.reviewBlockReason(booking(3L, BookingStatus.CONFIRMED), 3L, false));
        assertEquals("You have already reviewed this booking.",
                ReviewRules.reviewBlockReason(booking(3L, BookingStatus.EVENT_COMPLETED), 3L, true));
        assertEquals("You can only review your own booking.",
                ReviewRules.reviewBlockReason(booking(3L, BookingStatus.EVENT_COMPLETED), 99L, false));
    }

    @Test
    void photoRulesMatchReviewEligibility() {
        assertEquals("You can upload photos after the event is marked completed.",
                ReviewRules.photoBlockReason(booking(3L, BookingStatus.CONFIRMED), 3L, false));
        assertEquals("You have reached the photo limit for this booking.",
                ReviewRules.photoBlockReason(booking(3L, BookingStatus.EVENT_COMPLETED), 3L, true));
        assertNull(ReviewRules.photoBlockReason(booking(3L, BookingStatus.EVENT_COMPLETED), 3L, false));
    }

    private Booking booking(Long customerId, BookingStatus status) {
        User customer = new User();
        customer.setId(customerId);
        Booking booking = new Booking();
        booking.setCustomer(customer);
        booking.setStatus(status);
        return booking;
    }
}
