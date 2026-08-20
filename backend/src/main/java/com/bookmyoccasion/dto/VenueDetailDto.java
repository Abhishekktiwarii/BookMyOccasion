package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.VenueType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class VenueDetailDto {
    private Long id;
    private String name;
    private String description;
    private String city;
    private String area;
    private String address;
    private Double latitude;
    private Double longitude;
    private Integer minCapacity;
    private Integer maxCapacity;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private BigDecimal rating;
    private Integer reviewCount;
    private VenueType venueType;
    private boolean verified;
    private String packagesNotes;
    private Long ownerId;
    private String ownerName;
    private List<String> imageUrls;
    private String primaryImageUrl;
    private List<String> facilities;
    private List<ReviewDto> reviews;
    private List<CustomerPhotoDto> customerPhotos;
    private Integer matchPercent;
    private String matchingSummary;
    private boolean topRated;
    private boolean bestMatch;
    private Long bookableQuoteId;
    private List<ReviewableBookingDto> reviewableBookings;
}
