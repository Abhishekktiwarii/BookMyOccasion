package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.CreateReviewRequest;
import com.bookmyoccasion.dto.ReviewDto;
import com.bookmyoccasion.dto.ReviewableBookingDto;
import com.bookmyoccasion.dto.VenueRatingDto;
import com.bookmyoccasion.entity.Booking;
import com.bookmyoccasion.entity.Review;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.BadRequestException;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.mapper.EntityMapper;
import com.bookmyoccasion.repository.BookingRepository;
import com.bookmyoccasion.repository.CustomerPhotoRepository;
import com.bookmyoccasion.repository.ReviewRepository;
import com.bookmyoccasion.repository.VenueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final VenueRepository venueRepository;
    private final CustomerPhotoRepository customerPhotoRepository;
    private final AuthService authService;
    private final EntityMapper mapper;

    public ReviewService(
            ReviewRepository reviewRepository,
            BookingRepository bookingRepository,
            VenueRepository venueRepository,
            CustomerPhotoRepository customerPhotoRepository,
            AuthService authService,
            EntityMapper mapper
    ) {
        this.reviewRepository = reviewRepository;
        this.bookingRepository = bookingRepository;
        this.venueRepository = venueRepository;
        this.customerPhotoRepository = customerPhotoRepository;
        this.authService = authService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> forVenue(Long venueId) {
        if (!venueRepository.existsById(venueId)) {
            throw new ResourceNotFoundException("Venue not found");
        }
        return reviewRepository.findByVenue_IdOrderByCreatedAtDesc(venueId).stream()
                .map(mapper::toReviewDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public VenueRatingDto rating(Long venueId) {
        Venue venue = venueRepository.findById(venueId)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
        List<Review> reviews = reviewRepository.findByVenue_IdOrderByCreatedAtDesc(venueId);
        if (reviews.isEmpty()) {
            boolean demo = venue.getReviewCount() != null && venue.getReviewCount() > 0
                    && venue.getRating() != null && venue.getRating().compareTo(BigDecimal.ZERO) > 0;
            return VenueRatingDto.builder()
                    .venueId(venueId)
                    .rating(demo ? venue.getRating() : null)
                    .reviewCount(demo ? venue.getReviewCount() : 0)
                    .fromReviews(false)
                    .build();
        }
        BigDecimal average = VenueRatingCalculator.average(reviews.stream().map(Review::getRating).toList());
        return VenueRatingDto.builder()
                .venueId(venueId)
                .rating(average)
                .reviewCount(reviews.size())
                .fromReviews(true)
                .build();
    }

    @Transactional(readOnly = true)
    public List<ReviewableBookingDto> eligible(Long venueId) {
        User customer = authService.requireRole(Role.CUSTOMER);
        List<Booking> bookings = venueId == null
                ? bookingRepository.findByCustomer_IdOrderByCreatedAtDesc(customer.getId())
                : bookingRepository.findByCustomer_IdAndVenue_IdOrderByCreatedAtDesc(customer.getId(), venueId);
        return bookings.stream()
                .filter(ReviewRules::isCompleted)
                .map(booking -> ReviewableBookingDto.builder()
                        .bookingId(booking.getId())
                        .venueId(booking.getVenue().getId())
                        .venueName(booking.getVenue().getName())
                        .eventDate(booking.getBookingDate())
                        .reviewed(reviewRepository.existsByBooking_Id(booking.getId()))
                        .photoCount((int) customerPhotoRepository.countByBooking_Id(booking.getId()))
                        .build())
                .toList();
    }

    @Transactional
    public ReviewDto create(CreateReviewRequest request) {
        User customer = authService.requireRole(Role.CUSTOMER);
        Booking booking = bookingRepository.findDetailedById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        boolean already = reviewRepository.existsByBooking_Id(booking.getId());
        String reason = ReviewRules.reviewBlockReason(booking, customer.getId(), already);
        if (reason != null) {
            if (reason.contains("your own")) {
                throw new ForbiddenException(reason);
            }
            throw new BadRequestException(reason);
        }
        Review review = new Review();
        review.setCustomer(booking.getCustomer());
        review.setVenue(booking.getVenue());
        review.setBooking(booking);
        review.setRating(request.getRating());
        review.setComment(blankToNull(request.getComment()));
        Review saved = reviewRepository.save(review);
        recalculateVenueRating(booking.getVenue().getId());
        saved.getCustomer().getName();
        return mapper.toReviewDto(saved);
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> adminAll() {
        authService.requireRole(Role.ADMIN);
        return reviewRepository.findAllDetailed().stream().map(mapper::toReviewDto).toList();
    }

    @Transactional(readOnly = true)
    public ReviewDto adminGet(Long id) {
        authService.requireRole(Role.ADMIN);
        Review review = reviewRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        return mapper.toReviewDto(review);
    }

    @Transactional
    public ReviewDto setHidden(Long id, boolean hidden) {
        authService.requireRole(Role.ADMIN);
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        review.setHidden(hidden);
        Review saved = reviewRepository.save(review);
        if (saved.getVenue() != null) {
            recalculateVenueRating(saved.getVenue().getId());
        }
        saved.getCustomer().getName();
        if (saved.getVenue() != null) {
            saved.getVenue().getName();
        }
        return mapper.toReviewDto(saved);
    }

    @Transactional
    public void recalculateVenueRating(Long venueId) {
        Venue venue = venueRepository.findById(venueId)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
        List<Review> reviews = reviewRepository.findByVenue_IdOrderByCreatedAtDesc(venueId);
        if (reviews.isEmpty()) {
            venue.setReviewCount(0);
            venue.setRating(BigDecimal.ZERO);
            venueRepository.save(venue);
            return;
        }
        venue.setRating(VenueRatingCalculator.average(reviews.stream().map(Review::getRating).toList()));
        venue.setReviewCount(reviews.size());
        venueRepository.save(venue);
    }

    private String blankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
