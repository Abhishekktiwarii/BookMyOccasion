package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.VenueType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class VenueRecommendationResponse {

    private Long venueId;
    private String venueName;
    private String city;
    private String area;
    private VenueType venueType;
    private Integer minCapacity;
    private Integer maxCapacity;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private BigDecimal rating;
    private Integer reviewCount;
    private String primaryImage;
    private List<String> facilities;
    private boolean verified;
    private BigDecimal matchScore;
    private String matchingSummary;
}
