package com.bookmyoccasion.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collection;
import java.util.List;

/**
 * Average venue rating from actual review scores. Scale 1, HALF_UP (e.g. 4.6).
 */
public final class VenueRatingCalculator {

    public static final int SCALE = 1;
    public static final RoundingMode ROUNDING = RoundingMode.HALF_UP;
    public static final BigDecimal TOP_RATED_MIN = new BigDecimal("4.5");
    public static final int TOP_RATED_MIN_REVIEWS = 3;
    public static final int BEST_MATCH_MIN_PERCENT = 90;

    private VenueRatingCalculator() {
    }

    public static BigDecimal average(Collection<Integer> ratings) {
        if (ratings == null || ratings.isEmpty()) {
            return null;
        }
        BigDecimal sum = BigDecimal.ZERO;
        int count = 0;
        for (Integer rating : ratings) {
            if (rating == null) {
                continue;
            }
            sum = sum.add(BigDecimal.valueOf(rating));
            count++;
        }
        if (count == 0) {
            return null;
        }
        return sum.divide(BigDecimal.valueOf(count), SCALE, ROUNDING);
    }

    public static BigDecimal averageFromReviews(List<Integer> ratings) {
        return average(ratings);
    }

    public static boolean isTopRated(BigDecimal rating, int reviewCount) {
        return reviewCount >= TOP_RATED_MIN_REVIEWS
                && rating != null
                && rating.compareTo(TOP_RATED_MIN) >= 0;
    }

    public static boolean isBestMatch(Integer matchPercent) {
        return matchPercent != null && matchPercent >= BEST_MATCH_MIN_PERCENT;
    }
}
