package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.RecommendationPageResponse;
import com.bookmyoccasion.dto.VenueRecommendationResponse;
import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.entity.VenueFacility;
import com.bookmyoccasion.enums.EventType;
import com.bookmyoccasion.enums.VenueType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class MatchingServiceTest {

    private MatchingService matchingService;
    private EventRequirement weddingInPune;

    @BeforeEach
    void setUp() {
        matchingService = new MatchingService();
        weddingInPune = requirement("Pune", 500, 500000, 800000, "Parking", "Catering", "AC");
    }

    @Test
    void perfectVenueMatchScoresOneHundred() {
        Venue perfect = venue("Perfect Pavilion", "Pune", 200, 800, 500000, 800000, 5.0,
                "Parking", "Catering", "AC", "Decoration");

        MatchingService.MatchBreakdown breakdown = matchingService.score(weddingInPune, perfect);
        List<MatchingService.ScoredVenue> results = matchingService.recommend(weddingInPune, List.of(perfect));

        assertEquals(30.0, breakdown.budget(), 0.01);
        assertEquals(25.0, breakdown.location(), 0.01);
        assertEquals(20.0, breakdown.capacity(), 0.01);
        assertEquals(15.0, breakdown.facilities(), 0.01);
        assertEquals(10.0, breakdown.rating(), 0.01);
        assertEquals(new BigDecimal("100.0"), breakdown.total());
        assertEquals(1, results.size());
        assertEquals("Perfect Pavilion", results.getFirst().venue().getName());
        assertEquals("Strong match for your budget, guest count and requested facilities.",
                results.getFirst().matchingSummary());
    }

    @Test
    void budgetMismatchLowersScoreButStillReturnsVenue() {
        Venue expensive = venue("Skyline Estate", "Pune", 200, 800, 2000000, 3000000, 5.0,
                "Parking", "Catering", "AC");

        MatchingService.MatchBreakdown breakdown = matchingService.score(weddingInPune, expensive);
        List<MatchingService.ScoredVenue> results = matchingService.recommend(weddingInPune, List.of(expensive));

        assertEquals(0.0, breakdown.budget(), 0.01);
        assertEquals(new BigDecimal("70.0"), breakdown.total());
        assertEquals(1, results.size());
        assertTrue(results.getFirst().matchingSummary().toLowerCase().contains("budget"));
    }

    @Test
    void capacityMismatchIsFilteredOut() {
        Venue tooSmall = venue("Magenta Hall", "Pune", 80, 280, 150000, 420000, 4.2,
                "Parking", "Catering", "AC", "Decoration", "DJ");

        assertFalse(matchingService.isCandidate(weddingInPune, tooSmall));
        assertEquals(0.0, matchingService.score(weddingInPune, tooSmall).capacity(), 0.01);
        assertTrue(matchingService.recommend(weddingInPune, List.of(tooSmall)).isEmpty());
    }

    @Test
    void facilityMismatchReducesFacilityPoints() {
        Venue missingFacilities = venue("Bare Hall", "Pune", 200, 800, 500000, 800000, 5.0,
                "Rooms", "DJ");

        MatchingService.MatchBreakdown breakdown = matchingService.score(weddingInPune, missingFacilities);
        List<MatchingService.ScoredVenue> results = matchingService.recommend(weddingInPune, List.of(missingFacilities));

        assertEquals(0.0, breakdown.facilities(), 0.01);
        assertEquals(new BigDecimal("85.0"), breakdown.total());
        assertEquals(1, results.size());
        assertTrue(results.getFirst().matchingSummary().contains("requested facilities are missing"));
    }

    @Test
    void differentCityIsExcluded() {
        Venue mumbai = venue("Marine Drive Palace", "Mumbai", 200, 800, 500000, 800000, 5.0,
                "Parking", "Catering", "AC");

        assertFalse(matchingService.isCandidate(weddingInPune, mumbai));
        assertEquals(0.0, matchingService.score(weddingInPune, mumbai).location(), 0.01);
        assertTrue(matchingService.recommend(weddingInPune, List.of(mumbai)).isEmpty());
    }

    @Test
    void multipleSeedVenuesAreRankedByMatchScore() {
        List<Venue> venues = seedCatalogue();

        List<MatchingService.ScoredVenue> results = matchingService.recommend(weddingInPune, venues);
        List<String> names = results.stream().map(item -> item.venue().getName()).toList();

        assertFalse(names.contains("Magenta Hall"));
        assertFalse(names.contains("Horizon Rooftop"));
        assertTrue(names.contains("Royal Orchid Banquets")
                || names.contains("The Pinnacle Ballroom")
                || names.contains("Celebration Garden"));

        for (int i = 1; i < results.size(); i++) {
            assertTrue(results.get(i - 1).matchScore().compareTo(results.get(i).matchScore()) >= 0);
        }

        MatchingService.MatchBreakdown royal = matchingService.score(weddingInPune, byName(venues, "Royal Orchid Banquets"));
        MatchingService.MatchBreakdown magenta = matchingService.score(weddingInPune, byName(venues, "Magenta Hall"));
        assertTrue(royal.total().doubleValue() > magenta.total().doubleValue());
        assertTrue(royal.capacity() > magenta.capacity());
    }

    @Test
    void recommendRanksAllQualifyingVenues() {
        List<Venue> venues = new ArrayList<>(seedCatalogue());
        venues.add(venue("Extra Lawn One", "Pune", 200, 900, 400000, 800000, 4.0, "Parking", "Catering", "AC"));
        venues.add(venue("Extra Lawn Two", "Pune", 250, 1000, 450000, 850000, 4.1, "Parking", "Catering", "AC"));
        venues.add(venue("Extra Lawn Three", "Pune", 180, 850, 420000, 780000, 3.9, "Parking", "Catering", "AC"));

        List<MatchingService.ScoredVenue> results = matchingService.recommend(weddingInPune, venues);
        long qualifying = venues.stream().filter(venue -> matchingService.isCandidate(weddingInPune, venue)).count();

        assertEquals(qualifying, results.size());
        assertTrue(results.size() > MatchingWeights.TOP_N);
        for (int i = 1; i < results.size(); i++) {
            assertTrue(results.get(i - 1).matchScore().compareTo(results.get(i).matchScore()) >= 0);
        }
    }

    @Test
    void recommendationPagesReturnBatchesOfSix() {
        List<Venue> venues = new ArrayList<>(seedCatalogue());
        venues.add(venue("Extra Lawn One", "Pune", 200, 900, 400000, 800000, 4.0, "Parking", "Catering", "AC"));
        venues.add(venue("Extra Lawn Two", "Pune", 250, 1000, 450000, 850000, 4.1, "Parking", "Catering", "AC"));
        venues.add(venue("Extra Lawn Three", "Pune", 180, 850, 420000, 780000, 3.9, "Parking", "Catering", "AC"));

        List<VenueRecommendationResponse> ranked = matchingService.recommend(weddingInPune, venues).stream()
                .map(scored -> VenueRecommendationResponse.builder()
                        .venueId(null)
                        .venueName(scored.venue().getName())
                        .matchScore(scored.matchScore())
                        .build())
                .toList();

        RecommendationPageResponse page0 = RecommendationPageResponse.of(ranked, 0, MatchingWeights.TOP_N);
        RecommendationPageResponse page1 = RecommendationPageResponse.of(ranked, 1, MatchingWeights.TOP_N);
        RecommendationPageResponse last = RecommendationPageResponse.of(ranked, page0.getTotalPages() - 1, MatchingWeights.TOP_N);

        assertEquals(MatchingWeights.TOP_N, page0.getContent().size());
        assertEquals(ranked.size(), page0.getTotalElements());
        assertTrue(page0.isHasNext());
        assertEquals(page0.getContent().getFirst().getVenueName(), ranked.getFirst().getVenueName());
        assertEquals(ranked.get(MatchingWeights.TOP_N).getVenueName(), page1.getContent().getFirst().getVenueName());
        assertFalse(last.isHasNext());
        assertEquals(ranked.size(), page0.getContent().size() + page1.getContent().size()
                + RecommendationPageResponse.of(ranked, 2, MatchingWeights.TOP_N).getContent().size());
    }

    @Test
    void noMatchingVenuesReturnsEmptyList() {
        EventRequirement mumbaiWedding = requirement("Mumbai", 500, 500000, 800000, "Parking", "Catering", "AC");
        List<MatchingService.ScoredVenue> results = matchingService.recommend(mumbaiWedding, seedCatalogue());

        assertTrue(results.isEmpty());
        assertTrue(matchingService.recommend(weddingInPune, List.of()).isEmpty());
    }

    private List<Venue> seedCatalogue() {
        List<String> luxury = List.of("Parking", "Catering", "AC", "Decoration", "Rooms", "DJ", "Outdoor Space");
        List<String> classic = List.of("Parking", "Catering", "AC", "Decoration", "DJ");
        List<String> outdoor = List.of("Parking", "Catering", "Decoration", "DJ", "Outdoor Space");
        List<String> corporate = List.of("Parking", "Catering", "AC", "Rooms");
        List<String> intimate = List.of("Parking", "AC", "Decoration", "Catering");

        return List.of(
                venue("Royal Orchid Banquets", "Pune", 200, 800, 450000, 1200000, 4.8, luxury.toArray(String[]::new)),
                venue("Grand Palace Lawns", "Pune", 300, 1200, 550000, 1600000, 4.7, luxury.toArray(String[]::new)),
                venue("Celebration Garden", "Pune", 150, 600, 280000, 750000, 4.6, outdoor.toArray(String[]::new)),
                venue("The Pinnacle Ballroom", "Pune", 180, 500, 400000, 980000, 4.9, luxury.toArray(String[]::new)),
                venue("Shivaji Lawns", "Pune", 400, 1500, 350000, 900000, 4.4, outdoor.toArray(String[]::new)),
                venue("Oakwood Convention", "Pune", 120, 900, 180000, 650000, 4.5, corporate.toArray(String[]::new)),
                venue("Riverstone Farmhouse", "Pune", 80, 350, 220000, 580000, 4.3, outdoor.toArray(String[]::new)),
                venue("Magenta Hall", "Pune", 80, 280, 150000, 420000, 4.2, classic.toArray(String[]::new)),
                venue("Horizon Rooftop", "Pune", 60, 220, 90000, 280000, 4.1, "Parking", "DJ", "AC", "Catering"),
                venue("Lotus Courtyard", "Pune", 200, 700, 320000, 860000, 4.6, luxury.toArray(String[]::new)),
                venue("Blossom Banquets", "Pune", 100, 350, 120000, 320000, 4.0, intimate.toArray(String[]::new))
        );
    }

    private Venue byName(List<Venue> venues, String name) {
        return venues.stream()
                .filter(venue -> name.equals(venue.getName()))
                .findFirst()
                .orElseThrow();
    }

    private EventRequirement requirement(String city, int guests, int minBudget, int maxBudget, String... facilities) {
        EventRequirement requirement = new EventRequirement();
        requirement.setEventType(EventType.WEDDING);
        requirement.setCity(city);
        requirement.setEventDate(LocalDate.of(2026, 12, 20));
        requirement.setGuestCount(guests);
        requirement.setMinBudget(BigDecimal.valueOf(minBudget));
        requirement.setMaxBudget(BigDecimal.valueOf(maxBudget));
        requirement.setFacilities(List.of(facilities));
        return requirement;
    }

    private Venue venue(String name, String city, int minCap, int maxCap, int minPrice, int maxPrice,
                        double rating, String... facilities) {
        Venue venue = new Venue();
        venue.setName(name);
        venue.setCity(city);
        venue.setArea(city);
        venue.setMinCapacity(minCap);
        venue.setMaxCapacity(maxCap);
        venue.setMinPrice(BigDecimal.valueOf(minPrice));
        venue.setMaxPrice(BigDecimal.valueOf(maxPrice));
        venue.setRating(BigDecimal.valueOf(rating));
        venue.setReviewCount(50);
        venue.setVenueType(VenueType.BANQUET_HALL);
        for (String facilityName : facilities) {
            VenueFacility facility = new VenueFacility();
            facility.setFacilityName(facilityName);
            facility.setVenue(venue);
            venue.getFacilities().add(facility);
        }
        return venue;
    }
}
