package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ReviewDto {
    private Long id;
    private Long customerId;
    private String customerName;
    private Long venueId;
    private String venueName;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
    private boolean verifiedBooking;
    private boolean hidden;
}
