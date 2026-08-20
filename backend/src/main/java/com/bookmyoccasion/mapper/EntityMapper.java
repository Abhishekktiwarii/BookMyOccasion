package com.bookmyoccasion.mapper;

import com.bookmyoccasion.dto.EventRequirementDto;
import com.bookmyoccasion.dto.ReviewDto;
import com.bookmyoccasion.dto.UserDto;
import com.bookmyoccasion.dto.VenueDetailDto;
import com.bookmyoccasion.dto.VenueRecommendationResponse;
import com.bookmyoccasion.dto.VenueSummaryDto;
import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.Review;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.entity.VenueFacility;
import com.bookmyoccasion.entity.VenueImage;
import com.bookmyoccasion.service.MatchingService;
import org.springframework.stereotype.Component;

import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Component
public class EntityMapper {

    public UserDto toUserDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .build();
    }

    public EventRequirementDto toRequirementDto(EventRequirement requirement) {
        return EventRequirementDto.builder()
                .id(requirement.getId())
                .customerId(requirement.getCustomer().getId())
                .customerName(requirement.getCustomer().getName())
                .eventType(requirement.getEventType())
                .city(requirement.getCity())
                .eventDate(requirement.getEventDate())
                .guestCount(requirement.getGuestCount())
                .minBudget(requirement.getMinBudget())
                .maxBudget(requirement.getMaxBudget())
                .requirements(requirement.getRequirements())
                .facilities(requirement.getFacilities() == null ? List.of() : new ArrayList<>(requirement.getFacilities()))
                .status(requirement.getStatus())
                .createdAt(requirement.getCreatedAt())
                .build();
    }

    public VenueRecommendationResponse toVenueRecommendation(MatchingService.ScoredVenue scored) {
        Venue venue = scored.venue();
        return VenueRecommendationResponse.builder()
                .venueId(venue.getId())
                .venueName(venue.getName())
                .city(venue.getCity())
                .area(venue.getArea())
                .venueType(venue.getVenueType())
                .minCapacity(venue.getMinCapacity())
                .maxCapacity(venue.getMaxCapacity())
                .minPrice(venue.getMinPrice())
                .maxPrice(venue.getMaxPrice())
                .rating(venue.getRating())
                .reviewCount(venue.getReviewCount())
                .primaryImage(primaryImage(venue))
                .facilities(facilityNames(venue))
                .matchScore(scored.matchScore())
                .matchingSummary(scored.matchingSummary())
                .build();
    }

    public VenueSummaryDto toVenueSummary(MatchingService.ScoredVenue scored) {
        int matchPercent = scored.matchScore() == null
                ? null
                : scored.matchScore().setScale(0, RoundingMode.HALF_UP).intValue();
        return toVenueSummary(scored.venue(), matchPercent);
    }

    public VenueSummaryDto toVenueSummary(Venue venue, Integer matchPercent) {
        return VenueSummaryDto.builder()
                .id(venue.getId())
                .name(venue.getName())
                .city(venue.getCity())
                .area(venue.getArea())
                .address(venue.getAddress())
                .minCapacity(venue.getMinCapacity())
                .maxCapacity(venue.getMaxCapacity())
                .minPrice(venue.getMinPrice())
                .maxPrice(venue.getMaxPrice())
                .rating(venue.getRating())
                .reviewCount(venue.getReviewCount())
                .venueType(venue.getVenueType())
                .verified(venue.isVerified())
                .primaryImageUrl(primaryImage(venue))
                .facilities(facilityNames(venue))
                .matchPercent(matchPercent)
                .build();
    }

    public VenueDetailDto toVenueDetail(Venue venue, List<Review> reviews, Integer matchPercent) {
        List<String> imageUrls = venue.getImages().stream()
                .sorted(Comparator.comparing(VenueImage::isPrimary).reversed())
                .map(VenueImage::getImageUrl)
                .toList();
        return VenueDetailDto.builder()
                .id(venue.getId())
                .name(venue.getName())
                .description(venue.getDescription())
                .city(venue.getCity())
                .area(venue.getArea())
                .address(venue.getAddress())
                .latitude(venue.getLatitude())
                .longitude(venue.getLongitude())
                .minCapacity(venue.getMinCapacity())
                .maxCapacity(venue.getMaxCapacity())
                .minPrice(venue.getMinPrice())
                .maxPrice(venue.getMaxPrice())
                .rating(venue.getRating())
                .reviewCount(venue.getReviewCount())
                .venueType(venue.getVenueType())
                .verified(venue.isVerified())
                .packagesNotes(venue.getPackagesNotes())
                .ownerId(venue.getOwner() != null ? venue.getOwner().getId() : null)
                .ownerName(venue.getOwner() != null ? venue.getOwner().getName() : null)
                .imageUrls(imageUrls)
                .primaryImageUrl(primaryImage(venue))
                .facilities(facilityNames(venue))
                .reviews(reviews.stream().map(this::toReviewDto).toList())
                .matchPercent(matchPercent)
                .build();
    }

    public ReviewDto toReviewDto(Review review) {
        return ReviewDto.builder()
                .id(review.getId())
                .customerId(review.getCustomer().getId())
                .customerName(review.getCustomer().getName())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }

    private String primaryImage(Venue venue) {
        return venue.getImages().stream()
                .filter(VenueImage::isPrimary)
                .map(VenueImage::getImageUrl)
                .findFirst()
                .orElseGet(() -> venue.getImages().stream().map(VenueImage::getImageUrl).findFirst().orElse(null));
    }

    private List<String> facilityNames(Venue venue) {
        return venue.getFacilities().stream().map(VenueFacility::getFacilityName).toList();
    }
}
