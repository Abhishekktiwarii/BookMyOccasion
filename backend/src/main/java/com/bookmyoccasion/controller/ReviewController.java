package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.CreateReviewRequest;
import com.bookmyoccasion.dto.ReviewDto;
import com.bookmyoccasion.dto.ReviewableBookingDto;
import com.bookmyoccasion.dto.VenueRatingDto;
import com.bookmyoccasion.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping("/api/reviews")
    public ResponseEntity<ApiResponse<ReviewDto>> create(@Valid @RequestBody CreateReviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Thanks! Your review helps other customers make better decisions.", reviewService.create(request)));
    }

    @GetMapping("/api/reviews/eligible")
    public ResponseEntity<ApiResponse<List<ReviewableBookingDto>>> eligible(@RequestParam(required = false) Long venueId) {
        return ResponseEntity.ok(ApiResponse.ok(reviewService.eligible(venueId)));
    }

    @GetMapping("/api/venues/{venueId:\\d+}/reviews")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> venueReviews(@PathVariable Long venueId) {
        return ResponseEntity.ok(ApiResponse.ok(reviewService.forVenue(venueId)));
    }

    @GetMapping("/api/venues/{venueId:\\d+}/rating")
    public ResponseEntity<ApiResponse<VenueRatingDto>> venueRating(@PathVariable Long venueId) {
        return ResponseEntity.ok(ApiResponse.ok(reviewService.rating(venueId)));
    }
}
