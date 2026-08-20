package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class VenueRatingDto {
    private Long venueId;
    private BigDecimal rating;
    private Integer reviewCount;
    private boolean fromReviews;
}
