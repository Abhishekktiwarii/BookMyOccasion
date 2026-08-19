package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.VenueDetailDto;
import com.bookmyoccasion.dto.VenueSummaryDto;
import com.bookmyoccasion.dto.VenueWriteRequest;
import com.bookmyoccasion.entity.Review;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.entity.VenueFacility;
import com.bookmyoccasion.entity.VenueImage;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.mapper.EntityMapper;
import com.bookmyoccasion.repository.ReviewRepository;
import com.bookmyoccasion.repository.UserRepository;
import com.bookmyoccasion.repository.VenueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@Service
public class VenueService {

    private final VenueRepository venueRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final EntityMapper mapper;
    private final AuthService authService;

    public VenueService(
            VenueRepository venueRepository,
            ReviewRepository reviewRepository,
            UserRepository userRepository,
            EntityMapper mapper,
            AuthService authService
    ) {
        this.venueRepository = venueRepository;
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.mapper = mapper;
        this.authService = authService;
    }

    @Transactional(readOnly = true)
    public List<VenueSummaryDto> list(String city) {
        List<Venue> venues;
        if (city != null && !city.isBlank()) {
            venues = venueRepository.findByCityIgnoreCaseOrderByRatingDesc(city.trim());
        } else {
            venues = venueRepository.findAll();
        }
        return venues.stream().map(venue -> mapper.toVenueSummary(venue, null)).toList();
    }

    @Transactional(readOnly = true)
    public List<VenueSummaryDto> featured() {
        return venueRepository.findTop8ByVerifiedTrueOrderByRatingDesc().stream()
                .map(venue -> mapper.toVenueSummary(venue, null))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<VenueSummaryDto> compare(List<Long> ids) {
        return venueRepository.findAllById(ids).stream()
                .map(venue -> mapper.toVenueSummary(venue, null))
                .toList();
    }

    @Transactional(readOnly = true)
    public VenueDetailDto getById(Long id) {
        Venue venue = venueRepository.findWithOwnerById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
        venue.getImages().size();
        venue.getFacilities().size();
        List<Review> reviews = reviewRepository.findByVenue_IdOrderByCreatedAtDesc(id);
        return mapper.toVenueDetail(venue, reviews, null);
    }

    @Transactional(readOnly = true)
    public List<VenueSummaryDto> partnerVenues() {
        User partner = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        Long ownerId = partner.getRole() == Role.ADMIN ? null : partner.getId();
        List<Venue> venues = ownerId == null
                ? venueRepository.findAll()
                : venueRepository.findByOwner_IdOrderByCreatedAtDesc(ownerId);
        return venues.stream().map(venue -> mapper.toVenueSummary(venue, null)).toList();
    }

    @Transactional
    public VenueDetailDto create(VenueWriteRequest request) {
        authService.requireRole(Role.ADMIN);
        Venue venue = new Venue();
        apply(venue, request);
        Venue saved = venueRepository.save(venue);
        return getById(saved.getId());
    }

    @Transactional
    public VenueDetailDto update(Long id, VenueWriteRequest request) {
        authService.requireRole(Role.ADMIN);
        Venue venue = venueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
        venue.getImages().clear();
        venue.getFacilities().clear();
        apply(venue, request);
        venueRepository.save(venue);
        return getById(id);
    }

    @Transactional
    public void delete(Long id) {
        authService.requireRole(Role.ADMIN);
        if (!venueRepository.existsById(id)) {
            throw new ResourceNotFoundException("Venue not found");
        }
        venueRepository.deleteById(id);
    }

    private void apply(Venue venue, VenueWriteRequest request) {
        venue.setName(request.getName());
        venue.setDescription(request.getDescription());
        venue.setCity(request.getCity());
        venue.setArea(request.getArea());
        venue.setAddress(request.getAddress());
        venue.setLatitude(request.getLatitude());
        venue.setLongitude(request.getLongitude());
        venue.setMinCapacity(request.getMinCapacity());
        venue.setMaxCapacity(request.getMaxCapacity());
        venue.setMinPrice(request.getMinPrice());
        venue.setMaxPrice(request.getMaxPrice());
        venue.setRating(request.getRating() == null ? BigDecimal.valueOf(4.5) : request.getRating());
        venue.setReviewCount(request.getReviewCount() == null ? 0 : request.getReviewCount());
        venue.setVenueType(request.getVenueType());
        venue.setVerified(request.isVerified());
        venue.setPackagesNotes(request.getPackagesNotes());
        if (request.getOwnerId() != null) {
            User owner = userRepository.findById(request.getOwnerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Owner not found"));
            venue.setOwner(owner);
        }
        if (request.getImageUrls() != null) {
            for (int i = 0; i < request.getImageUrls().size(); i++) {
                VenueImage image = new VenueImage();
                image.setVenue(venue);
                image.setImageUrl(request.getImageUrls().get(i));
                image.setPrimary(i == 0);
                venue.getImages().add(image);
            }
        }
        if (request.getFacilities() != null) {
            for (String name : request.getFacilities()) {
                VenueFacility facility = new VenueFacility();
                facility.setVenue(venue);
                facility.setFacilityName(normalizeFacility(name));
                venue.getFacilities().add(facility);
            }
        }
    }

    private String normalizeFacility(String name) {
        return name == null ? "" : name.trim();
    }

    @Transactional(readOnly = true)
    public List<String> cities() {
        return venueRepository.findAll().stream()
                .map(Venue::getCity)
                .map(city -> city.substring(0, 1).toUpperCase(Locale.ROOT) + city.substring(1))
                .distinct()
                .sorted()
                .toList();
    }
}
