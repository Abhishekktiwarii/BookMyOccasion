package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@Builder
public class AvailabilityResponse {
    private boolean available;
    private Long venueId;
    private String venueName;
    private LocalDate eventDate;
    private String message;
}
