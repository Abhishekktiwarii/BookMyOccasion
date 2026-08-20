package com.bookmyoccasion.service;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class VenueRatingCalculatorTest {

    @Test
    void averagesFiveReviewsToOneDecimal() {
        BigDecimal average = VenueRatingCalculator.average(List.of(5, 5, 4, 5, 4));
        assertEquals(new BigDecimal("4.6"), average);
    }

    @Test
    void emptyReviewsHaveNoAverage() {
        assertNull(VenueRatingCalculator.average(List.of()));
        assertFalse(VenueRatingCalculator.isTopRated(null, 0));
    }

    @Test
    void topRatedRequiresThresholdAndCount() {
        assertTrue(VenueRatingCalculator.isTopRated(new BigDecimal("4.6"), 3));
        assertFalse(VenueRatingCalculator.isTopRated(new BigDecimal("4.6"), 2));
        assertFalse(VenueRatingCalculator.isTopRated(new BigDecimal("4.4"), 10));
        assertTrue(VenueRatingCalculator.isBestMatch(94));
        assertFalse(VenueRatingCalculator.isBestMatch(80));
        assertFalse(VenueRatingCalculator.isBestMatch(null));
    }
}
