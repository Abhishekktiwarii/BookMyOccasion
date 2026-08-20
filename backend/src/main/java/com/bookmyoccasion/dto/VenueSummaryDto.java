package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.VenueType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class VenueSummaryDto {
    private Long id;
    private String name;
    private String city;
    private String area;
    private String address;
    private Integer minCapacity;
    private Integer maxCapacity;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private BigDecimal rating;
    private Integer reviewCount;
    private VenueType venueType;
    private boolean verified;
    private String ownerName;
    private String primaryImageUrl;
    private List<String> facilities;
    private Integer matchPercent;
}
