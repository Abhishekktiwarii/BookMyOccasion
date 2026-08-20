package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@Builder
public class ReviewableBookingDto {
    private Long bookingId;
    private Long venueId;
    private String venueName;
    private LocalDate eventDate;
    private boolean reviewed;
    private int photoCount;
}
