package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class CustomerPhotoDto {
    private Long id;
    private Long venueId;
    private String imageUrl;
    private String caption;
    private String customerName;
    private LocalDate eventDate;
    private LocalDateTime createdAt;
    private boolean verifiedBooking;
}
