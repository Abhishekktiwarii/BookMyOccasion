package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.VenueType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
public class VenueWriteRequest {

    @NotBlank
    private String name;

    @NotBlank
    private String description;

    @NotBlank
    private String city;

    @NotBlank
    private String area;

    @NotBlank
    private String address;

    private Double latitude;
    private Double longitude;

    @NotNull
    private Integer minCapacity;

    @NotNull
    private Integer maxCapacity;

    @NotNull
    private BigDecimal minPrice;

    @NotNull
    private BigDecimal maxPrice;

    private BigDecimal rating;
    private Integer reviewCount;

    @NotNull
    private VenueType venueType;

    private boolean verified = true;
    private String packagesNotes;
    private Long ownerId;
    private List<String> imageUrls = new ArrayList<>();
    private List<String> facilities = new ArrayList<>();
}
