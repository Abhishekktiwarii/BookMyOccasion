package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class ReviewDto {
    private Long id;
    private Long customerId;
    private String customerName;
    private Integer rating;
    private String comment;
    private Instant createdAt;
}
