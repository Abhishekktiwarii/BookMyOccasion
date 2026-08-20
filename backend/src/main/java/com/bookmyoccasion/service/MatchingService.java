package com.bookmyoccasion.service;

import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.entity.VenueFacility;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class MatchingService {

    public List<ScoredVenue> recommend(EventRequirement requirement, List<Venue> venues) {
        if (requirement == null || venues == null || venues.isEmpty()) {
            return List.of();
        }

        List<Venue> candidates = venues.stream()
                .filter(venue -> isCandidate(requirement, venue))
                .toList();
        if (candidates.isEmpty()) {
            return List.of();
        }

        return candidates.stream()
                .map(venue -> toScoredVenue(requirement, venue))
                .sorted(Comparator.comparing(ScoredVenue::matchScore).reversed()
                        .thenComparing(item -> nullSafeRating(item.venue()), Comparator.reverseOrder())
                        .thenComparing(item -> item.venue().getName(), Comparator.nullsLast(String::compareToIgnoreCase)))
                .toList();
    }

    public boolean isCandidate(EventRequirement requirement, Venue venue) {
        if (venue == null || venue.getCity() == null || requirement.getCity() == null) {
            return false;
        }
        if (!venue.getCity().equalsIgnoreCase(requirement.getCity().trim())) {
            return false;
        }
        if (requirement.getGuestCount() == null || venue.getMaxCapacity() == null) {
            return false;
        }
        double hardLimit = venue.getMaxCapacity() * MatchingWeights.CAPACITY_HARD_LIMIT_RATIO;
        return requirement.getGuestCount() <= hardLimit;
    }

    public MatchBreakdown score(EventRequirement requirement, Venue venue) {
        double budget = budgetScore(requirement, venue);
        double location = locationScore(requirement, venue);
        double capacity = capacityScore(requirement, venue);
        double facilities = facilityScore(requirement, venue);
        double rating = ratingScore(venue);
        BigDecimal total = BigDecimal.valueOf(budget + location + capacity + facilities + rating)
                .setScale(1, RoundingMode.HALF_UP);
        return new MatchBreakdown(budget, location, capacity, facilities, rating, total);
    }

    public String matchingSummary(MatchBreakdown breakdown) {
        boolean strongBudget = breakdown.budget() >= MatchingWeights.BUDGET * MatchingWeights.STRONG_THRESHOLD;
        boolean strongCapacity = breakdown.capacity() >= MatchingWeights.CAPACITY * MatchingWeights.STRONG_THRESHOLD;
        boolean strongFacilities = breakdown.facilities() >= MatchingWeights.FACILITIES * MatchingWeights.STRONG_THRESHOLD;
        boolean weakBudget = breakdown.budget() < MatchingWeights.BUDGET * MatchingWeights.WEAK_THRESHOLD;
        boolean weakCapacity = breakdown.capacity() < MatchingWeights.CAPACITY * MatchingWeights.WEAK_THRESHOLD;
        boolean weakFacilities = breakdown.facilities() < MatchingWeights.FACILITIES * MatchingWeights.WEAK_THRESHOLD;

        if (strongBudget && strongCapacity && strongFacilities) {
            return "Strong match for your budget, guest count and requested facilities.";
        }
        if (strongCapacity && weakBudget && strongFacilities) {
            return "Fits your guest count and facilities well, but the venue pricing is outside your budget.";
        }
        if (strongCapacity && weakBudget) {
            return "Fits your guest count well, but the venue pricing is outside your budget.";
        }
        if (strongBudget && weakCapacity) {
            return "Fits your budget, but the venue capacity is not an ideal match for your guest count.";
        }
        if (strongBudget && strongCapacity && !strongFacilities) {
            return "Strong match for your budget and guest count, though some requested facilities are missing.";
        }
        if (strongFacilities && weakBudget && weakCapacity) {
            return "Has the facilities you asked for, but budget and guest count are a weaker fit.";
        }
        if (strongBudget && strongFacilities) {
            return "Strong match for your budget and requested facilities.";
        }
        if (strongCapacity && strongFacilities) {
            return "Strong match for your guest count and requested facilities.";
        }
        if (weakBudget && weakFacilities) {
            return "Location is a match, but budget and facilities are only a partial fit.";
        }
        return "A useful option in your city based on the available venue details.";
    }

    private ScoredVenue toScoredVenue(EventRequirement requirement, Venue venue) {
        MatchBreakdown breakdown = score(requirement, venue);
        return new ScoredVenue(venue, breakdown.total(), matchingSummary(breakdown), breakdown);
    }

    private double budgetScore(EventRequirement requirement, Venue venue) {
        BigDecimal guestMin = requirement.getMinBudget();
        BigDecimal guestMax = requirement.getMaxBudget();
        BigDecimal venueMin = venue.getMinPrice();
        BigDecimal venueMax = venue.getMaxPrice();
        if (guestMin == null || guestMax == null || venueMin == null || venueMax == null) {
            return 0;
        }

        boolean overlaps = venueMin.compareTo(guestMax) <= 0 && venueMax.compareTo(guestMin) >= 0;
        if (overlaps) {
            BigDecimal venueMid = venueMin.add(venueMax).divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
            if (venueMid.compareTo(guestMin) >= 0 && venueMid.compareTo(guestMax) <= 0) {
                return MatchingWeights.BUDGET;
            }
            return MatchingWeights.BUDGET * 0.80;
        }

        if (venueMin.compareTo(guestMax) > 0) {
            BigDecimal gap = venueMin.subtract(guestMax);
            BigDecimal slight = guestMax.multiply(BigDecimal.valueOf(MatchingWeights.BUDGET_SLIGHT_OUTSIDE_RATIO));
            if (gap.compareTo(slight) <= 0) {
                return MatchingWeights.BUDGET * 0.45;
            }
            return 0;
        }

        BigDecimal gap = guestMin.subtract(venueMax);
        BigDecimal slight = guestMin.multiply(BigDecimal.valueOf(MatchingWeights.BUDGET_SLIGHT_OUTSIDE_RATIO));
        if (gap.compareTo(slight) <= 0) {
            return MatchingWeights.BUDGET * 0.50;
        }
        return 0;
    }

    private double locationScore(EventRequirement requirement, Venue venue) {
        if (venue.getCity() != null
                && requirement.getCity() != null
                && venue.getCity().equalsIgnoreCase(requirement.getCity().trim())) {
            return MatchingWeights.LOCATION;
        }
        return 0;
    }

    private double capacityScore(EventRequirement requirement, Venue venue) {
        if (requirement.getGuestCount() == null || venue.getMinCapacity() == null || venue.getMaxCapacity() == null) {
            return 0;
        }
        int guests = requirement.getGuestCount();
        int min = venue.getMinCapacity();
        int max = venue.getMaxCapacity();
        if (max <= 0) {
            return 0;
        }

        if (guests >= min && guests <= max) {
            double fill = guests / (double) max;
            if (fill >= 0.45 && fill <= 0.92) {
                return MatchingWeights.CAPACITY;
            }
            return MatchingWeights.CAPACITY * 0.85;
        }

        if (guests < min) {
            double ratio = guests / (double) min;
            if (ratio >= 0.70) {
                return MatchingWeights.CAPACITY * 0.50;
            }
            if (ratio >= 0.40) {
                return MatchingWeights.CAPACITY * 0.25;
            }
            return MatchingWeights.CAPACITY * 0.10;
        }

        double overflow = guests / (double) max;
        if (overflow <= 1.15) {
            return MatchingWeights.CAPACITY * 0.40;
        }
        if (overflow <= MatchingWeights.CAPACITY_HARD_LIMIT_RATIO) {
            return MatchingWeights.CAPACITY * 0.20;
        }
        return 0;
    }

    private double facilityScore(EventRequirement requirement, Venue venue) {
        List<String> requested = requestedFacilities(requirement);
        if (requested.isEmpty()) {
            return MatchingWeights.FACILITIES;
        }
        Set<String> available = venue.getFacilities() == null ? Set.of() : venue.getFacilities().stream()
                .map(VenueFacility::getFacilityName)
                .filter(name -> name != null && !name.isBlank())
                .map(value -> value.toLowerCase(Locale.ROOT).trim())
                .collect(Collectors.toSet());
        long matched = requested.stream()
                .filter(item -> available.contains(item.toLowerCase(Locale.ROOT).trim()))
                .count();
        return (matched / (double) requested.size()) * MatchingWeights.FACILITIES;
    }

    private double ratingScore(Venue venue) {
        if (venue.getRating() == null) {
            return 0;
        }
        double rating = Math.max(0, Math.min(5.0, venue.getRating().doubleValue()));
        return (rating / 5.0) * MatchingWeights.RATING;
    }

    private List<String> requestedFacilities(EventRequirement requirement) {
        if (requirement.getFacilities() == null) {
            return List.of();
        }
        List<String> requested = new ArrayList<>();
        for (String facility : requirement.getFacilities()) {
            if (facility != null && !facility.isBlank()) {
                requested.add(facility.trim());
            }
        }
        return requested;
    }

    private BigDecimal nullSafeRating(Venue venue) {
        return venue.getRating() == null ? BigDecimal.ZERO : venue.getRating();
    }

    public record MatchBreakdown(
            double budget,
            double location,
            double capacity,
            double facilities,
            double rating,
            BigDecimal total
    ) {
    }

    public record ScoredVenue(
            Venue venue,
            BigDecimal matchScore,
            String matchingSummary,
            MatchBreakdown breakdown
    ) {
    }
}
