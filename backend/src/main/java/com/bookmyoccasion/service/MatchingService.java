package com.bookmyoccasion.service;

import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.entity.VenueFacility;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class MatchingService {

    public static final int TOP_N = 6;

    private static final double BUDGET_WEIGHT = 0.30;
    private static final double LOCATION_WEIGHT = 0.25;
    private static final double CAPACITY_WEIGHT = 0.20;
    private static final double FACILITY_WEIGHT = 0.15;
    private static final double RATING_WEIGHT = 0.10;

    public List<ScoredVenue> recommend(EventRequirement requirement, List<Venue> venues) {
        List<Venue> cityPool = venues.stream()
                .filter(venue -> venue.getCity() != null && venue.getCity().equalsIgnoreCase(requirement.getCity()))
                .toList();
        List<Venue> pool = cityPool.size() >= TOP_N ? cityPool : venues;

        return pool.stream()
                .map(venue -> new ScoredVenue(venue, score(requirement, venue)))
                .sorted(Comparator.comparingInt(ScoredVenue::matchPercent).reversed()
                        .thenComparing(item -> item.venue().getRating(), Comparator.reverseOrder()))
                .limit(TOP_N)
                .toList();
    }

    public int score(EventRequirement requirement, Venue venue) {
        double total = (BUDGET_WEIGHT * budgetScore(requirement, venue))
                + (LOCATION_WEIGHT * locationScore(requirement, venue))
                + (CAPACITY_WEIGHT * capacityScore(requirement, venue))
                + (FACILITY_WEIGHT * facilityScore(requirement, venue))
                + (RATING_WEIGHT * ratingScore(venue));
        return BigDecimal.valueOf(total * 100).setScale(0, RoundingMode.HALF_UP).intValue();
    }

    private double budgetScore(EventRequirement requirement, Venue venue) {
        BigDecimal guestBudgetMin = requirement.getMinBudget();
        BigDecimal guestBudgetMax = requirement.getMaxBudget();
        BigDecimal venueMin = venue.getMinPrice();
        BigDecimal venueMax = venue.getMaxPrice();

        boolean overlaps = venueMin.compareTo(guestBudgetMax) <= 0 && venueMax.compareTo(guestBudgetMin) >= 0;
        if (overlaps) {
            BigDecimal venueMid = venueMin.add(venueMax).divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
            if (venueMid.compareTo(guestBudgetMin) >= 0 && venueMid.compareTo(guestBudgetMax) <= 0) {
                return 1.00;
            }
            return 0.80;
        }

        BigDecimal overBy = venueMin.subtract(guestBudgetMax);
        if (overBy.compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal twentyPercent = guestBudgetMax.multiply(BigDecimal.valueOf(0.20));
            if (overBy.compareTo(twentyPercent) <= 0) {
                return 0.45;
            }
            return 0.10;
        }
        return 0.55;
    }

    private double locationScore(EventRequirement requirement, Venue venue) {
        if (venue.getCity() == null || !venue.getCity().equalsIgnoreCase(requirement.getCity())) {
            return 0.15;
        }
        String haystack = ((requirement.getRequirements() == null ? "" : requirement.getRequirements()) + " "
                + requirement.getCity()).toLowerCase(Locale.ROOT);
        if (venue.getArea() != null && haystack.contains(venue.getArea().toLowerCase(Locale.ROOT))) {
            return 1.00;
        }
        return 0.85;
    }

    private double capacityScore(EventRequirement requirement, Venue venue) {
        int guests = requirement.getGuestCount();
        int min = venue.getMinCapacity();
        int max = venue.getMaxCapacity();
        if (guests >= min && guests <= max) {
            double fill = guests / (double) max;
            if (fill >= 0.45 && fill <= 0.92) {
                return 1.00;
            }
            return 0.85;
        }
        if (guests < min) {
            double ratio = guests / (double) min;
            return Math.max(0.25, ratio);
        }
        double overflow = guests / (double) max;
        if (overflow <= 1.15) {
            return 0.20;
        }
        return 0.05;
    }

    private double facilityScore(EventRequirement requirement, Venue venue) {
        List<String> requested = requirement.getFacilities();
        if (requested == null || requested.isEmpty()) {
            return 1.00;
        }
        Set<String> available = venue.getFacilities().stream()
                .map(VenueFacility::getFacilityName)
                .map(value -> value.toLowerCase(Locale.ROOT).trim())
                .collect(Collectors.toSet());
        long matched = requested.stream()
                .filter(item -> available.contains(item.toLowerCase(Locale.ROOT).trim()))
                .count();
        return matched / (double) requested.size();
    }

    private double ratingScore(Venue venue) {
        if (venue.getRating() == null) {
            return 0.50;
        }
        return venue.getRating().doubleValue() / 5.0;
    }

    public record ScoredVenue(Venue venue, int matchPercent) {
    }
}
