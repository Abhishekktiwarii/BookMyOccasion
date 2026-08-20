package com.bookmyoccasion.mapper;

import com.bookmyoccasion.dto.CustomerPhotoDto;
import com.bookmyoccasion.dto.EventRequirementDto;
import com.bookmyoccasion.dto.ReviewDto;
import com.bookmyoccasion.dto.ReviewableBookingDto;
import com.bookmyoccasion.dto.UserDto;
import com.bookmyoccasion.dto.VenueDetailDto;
import com.bookmyoccasion.dto.VenueRecommendationResponse;
import com.bookmyoccasion.dto.VenueSummaryDto;
import com.bookmyoccasion.entity.CustomerPhoto;
import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.Review;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.entity.VenueFacility;
import com.bookmyoccasion.entity.VenueImage;
import com.bookmyoccasion.service.MatchingService;
import com.bookmyoccasion.service.ReviewRules;
import com.bookmyoccasion.service.VenueRatingCalculator;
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
                .verified(venue.isVerified())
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
                .ownerName(venue.getOwner() != null ? venue.getOwner().getName() : null)
                .primaryImageUrl(primaryImage(venue))
                .facilities(facilityNames(venue))
                .matchPercent(matchPercent)
                .build();
    }

    public VenueDetailDto toVenueDetail(
            Venue venue,
            List<Review> reviews,
            List<CustomerPhoto> photos,
            Integer matchPercent,
            String matchingSummary,
            Long bookableQuoteId,
            List<ReviewableBookingDto> reviewableBookings
    ) {
        List<Review> safeReviews = reviews == null ? List.of() : reviews;
        List<CustomerPhoto> safePhotos = photos == null ? List.of() : photos;
        java.math.BigDecimal rating = venue.getRating();
        Integer reviewCount = venue.getReviewCount();
        boolean fromReviews = !safeReviews.isEmpty();
        if (fromReviews) {
            rating = VenueRatingCalculator.average(safeReviews.stream().map(Review::getRating).toList());
            reviewCount = safeReviews.size();
        }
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
                .rating(rating)
                .reviewCount(reviewCount == null ? 0 : reviewCount)
                .venueType(venue.getVenueType())
                .verified(venue.isVerified())
                .packagesNotes(venue.getPackagesNotes())
                .ownerId(venue.getOwner() != null ? venue.getOwner().getId() : null)
                .ownerName(venue.getOwner() != null ? venue.getOwner().getName() : null)
                .imageUrls(imageUrls)
                .primaryImageUrl(primaryImage(venue))
                .facilities(facilityNames(venue))
                .reviews(safeReviews.stream().map(this::toReviewDto).toList())
                .customerPhotos(safePhotos.stream().map(this::toCustomerPhotoDto).toList())
                .matchPercent(matchPercent)
                .matchingSummary(matchingSummary)
                .topRated(fromReviews && VenueRatingCalculator.isTopRated(rating, reviewCount))
                .bestMatch(VenueRatingCalculator.isBestMatch(matchPercent))
                .bookableQuoteId(bookableQuoteId)
                .reviewableBookings(reviewableBookings == null ? List.of() : reviewableBookings)
                .build();
    }

    public VenueDetailDto toVenueDetail(Venue venue, List<Review> reviews, Integer matchPercent) {
        return toVenueDetail(venue, reviews, List.of(), matchPercent, null, null, List.of());
    }

    public ReviewDto toReviewDto(Review review) {
        boolean verified = review.getBooking() != null && ReviewRules.isCompleted(review.getBooking());
        return ReviewDto.builder()
                .id(review.getId())
                .customerId(review.getCustomer().getId())
                .customerName(publicDisplayName(review.getCustomer().getName()))
                .venueId(review.getVenue() != null ? review.getVenue().getId() : null)
                .venueName(review.getVenue() != null ? review.getVenue().getName() : null)
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .verifiedBooking(verified)
                .hidden(review.isHidden())
                .build();
    }

    public CustomerPhotoDto toCustomerPhotoDto(CustomerPhoto photo) {
        boolean verified = photo.getBooking() != null && ReviewRules.isCompleted(photo.getBooking());
        return CustomerPhotoDto.builder()
                .id(photo.getId())
                .venueId(photo.getVenue() != null ? photo.getVenue().getId() : null)
                .imageUrl(photo.getImageUrl())
                .caption(photo.getCaption())
                .customerName(firstName(photo.getCustomer() != null ? photo.getCustomer().getName() : null))
                .eventDate(photo.getBooking() != null ? photo.getBooking().getBookingDate() : null)
                .createdAt(photo.getCreatedAt())
                .verifiedBooking(verified)
                .build();
    }

    public String publicDisplayName(String name) {
        if (name == null || name.isBlank()) {
            return "Customer";
        }
        String[] parts = name.trim().split("\\s+");
        if (parts.length == 1) {
            return parts[0];
        }
        String last = parts[parts.length - 1];
        String initial = last.isEmpty() ? "" : last.substring(0, 1).toUpperCase() + ".";
        return parts[0] + " " + initial;
    }

    public String firstName(String name) {
        if (name == null || name.isBlank()) {
            return "Customer";
        }
        return name.trim().split("\\s+")[0];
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
