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
public class PartnerVenueUpdateRequest {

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

    @NotNull
    private VenueType venueType;

    private String packagesNotes;
    private List<String> imageUrls;
    private List<String> facilities = new ArrayList<>();
}
