package com.bookmyoccasion.service;

import com.bookmyoccasion.config.CurrentUserHolder;
import com.bookmyoccasion.dto.PartnerVenueUpdateRequest;
import com.bookmyoccasion.dto.ReviewableBookingDto;
import com.bookmyoccasion.dto.VenueDetailDto;
import com.bookmyoccasion.dto.VenueSummaryDto;
import com.bookmyoccasion.dto.VenueWriteRequest;
import com.bookmyoccasion.entity.CustomerPhoto;
import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.Quote;
import com.bookmyoccasion.entity.Review;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.entity.VenueFacility;
import com.bookmyoccasion.entity.VenueImage;
import com.bookmyoccasion.enums.QuoteStatus;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.mapper.EntityMapper;
import com.bookmyoccasion.repository.BookingRepository;
import com.bookmyoccasion.repository.CustomerPhotoRepository;
import com.bookmyoccasion.repository.EventRequirementRepository;
import com.bookmyoccasion.repository.QuoteRepository;
import com.bookmyoccasion.repository.ReviewRepository;
import com.bookmyoccasion.repository.UserRepository;
import com.bookmyoccasion.repository.VenueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

@Service
public class VenueService {

    private final VenueRepository venueRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final EventRequirementRepository requirementRepository;
    private final QuoteRepository quoteRepository;
    private final BookingRepository bookingRepository;
    private final CustomerPhotoRepository customerPhotoRepository;
    private final MatchingService matchingService;
    private final ImageStorageService imageStorageService;
    private final EntityMapper mapper;
    private final AuthService authService;

    public VenueService(
            VenueRepository venueRepository,
            ReviewRepository reviewRepository,
            UserRepository userRepository,
            EventRequirementRepository requirementRepository,
            QuoteRepository quoteRepository,
            BookingRepository bookingRepository,
            CustomerPhotoRepository customerPhotoRepository,
            MatchingService matchingService,
            ImageStorageService imageStorageService,
            EntityMapper mapper,
            AuthService authService
    ) {
        this.venueRepository = venueRepository;
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.requirementRepository = requirementRepository;
        this.quoteRepository = quoteRepository;
        this.bookingRepository = bookingRepository;
        this.customerPhotoRepository = customerPhotoRepository;
        this.matchingService = matchingService;
        this.imageStorageService = imageStorageService;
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
    public List<VenueSummaryDto> adminList() {
        authService.requireRole(Role.ADMIN);
        return venueRepository.findAllWithOwner().stream()
                .map(venue -> mapper.toVenueSummary(venue, null))
                .toList();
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
        return getById(id, null);
    }

    @Transactional(readOnly = true)
    public VenueDetailDto getById(Long id, Long requirementId) {
        Venue venue = venueRepository.findWithOwnerById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
        venue.getImages().size();
        venue.getFacilities().size();
        List<Review> reviews = reviewRepository.findByVenue_IdOrderByCreatedAtDesc(id);
        List<CustomerPhoto> photos = customerPhotoRepository.findByVenue_IdOrderByCreatedAtDesc(id);
        Integer matchPercent = null;
        String matchingSummary = null;
        if (requirementId != null) {
            EventRequirement requirement = requirementRepository.findById(requirementId).orElse(null);
            if (requirement != null) {
                requirement.getFacilities().size();
                if (matchingService.isCandidate(requirement, venue)) {
                    MatchingService.MatchBreakdown breakdown = matchingService.score(requirement, venue);
                    matchPercent = breakdown.total().setScale(0, RoundingMode.HALF_UP).intValue();
                    matchingSummary = matchingService.matchingSummary(breakdown);
                }
            }
        }
        return mapper.toVenueDetail(
                venue,
                reviews,
                photos,
                matchPercent,
                matchingSummary,
                bookableQuoteId(venue.getId()),
                reviewableForCurrentCustomer(venue.getId())
        );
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
        applyProfile(venue, request);
        venue.setVerified(request.isVerified());
        venue.setRating(request.getRating() == null ? BigDecimal.valueOf(4.5) : request.getRating());
        venue.setReviewCount(request.getReviewCount() == null ? 0 : request.getReviewCount());
        replaceImages(venue, request.getImageUrls());
        replaceFacilities(venue, request.getFacilities());
        Venue saved = venueRepository.save(venue);
        return getById(saved.getId());
    }

    @Transactional
    public VenueDetailDto update(Long id, VenueWriteRequest request) {
        authService.requireRole(Role.ADMIN);
        Venue venue = venueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
        applyProfile(venue, request);
        venue.setVerified(request.isVerified());
        venue.getImages().clear();
        venue.getFacilities().clear();
        replaceImages(venue, request.getImageUrls());
        replaceFacilities(venue, request.getFacilities());
        venueRepository.save(venue);
        return getById(id);
    }

    @Transactional
    public VenueDetailDto partnerUpdate(Long id, PartnerVenueUpdateRequest request) {
        Venue venue = requireOwnedVenue(id);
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
        venue.setVenueType(request.getVenueType());
        venue.setPackagesNotes(request.getPackagesNotes());
        if (request.getImageUrls() != null) {
            venue.getImages().clear();
            replaceImages(venue, request.getImageUrls());
        }
        venue.getFacilities().clear();
        replaceFacilities(venue, request.getFacilities());
        venueRepository.save(venue);
        return getById(id);
    }

    @Transactional
    public VenueDetailDto addOfficialImage(Long id, MultipartFile file) {
        Venue venue = requireOwnedVenue(id);
        String url = imageStorageService.store(file, "venues");
        VenueImage image = new VenueImage();
        image.setVenue(venue);
        image.setImageUrl(url);
        image.setPrimary(venue.getImages().isEmpty());
        venue.getImages().add(image);
        venueRepository.save(venue);
        return getById(id);
    }

    @Transactional
    public VenueDetailDto setVerified(Long id, boolean verified) {
        authService.requireRole(Role.ADMIN);
        Venue venue = venueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
        venue.setVerified(verified);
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

    private void applyProfile(Venue venue, VenueWriteRequest request) {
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
        venue.setVenueType(request.getVenueType());
        venue.setPackagesNotes(request.getPackagesNotes());
        if (request.getOwnerId() != null) {
            User owner = userRepository.findById(request.getOwnerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Owner not found"));
            venue.setOwner(owner);
        }
    }

    private void replaceImages(Venue venue, List<String> imageUrls) {
        if (imageUrls == null) {
            return;
        }
        for (int i = 0; i < imageUrls.size(); i++) {
            VenueImage image = new VenueImage();
            image.setVenue(venue);
            image.setImageUrl(imageUrls.get(i));
            image.setPrimary(i == 0);
            venue.getImages().add(image);
        }
    }

    private void replaceFacilities(Venue venue, List<String> facilities) {
        if (facilities == null) {
            return;
        }
        for (String name : facilities) {
            String normalized = normalizeFacility(name);
            if (normalized.isBlank()) {
                continue;
            }
            VenueFacility facility = new VenueFacility();
            facility.setVenue(venue);
            facility.setFacilityName(normalized);
            venue.getFacilities().add(facility);
        }
    }

    private Venue requireOwnedVenue(Long id) {
        User partner = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        Venue venue = venueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
        boolean owner = venue.getOwner() != null && venue.getOwner().getId().equals(partner.getId());
        if (!owner && partner.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You can only edit your own venue.");
        }
        venue.getImages().size();
        venue.getFacilities().size();
        return venue;
    }

    private Long bookableQuoteId(Long venueId) {
        User user = CurrentUserHolder.get();
        if (user == null || user.getRole() != Role.CUSTOMER) {
            return null;
        }
        List<Quote> quotes = quoteRepository.findByCustomer_IdAndVenue_IdAndStatusOrderByCreatedAtDesc(
                user.getId(), venueId, QuoteStatus.SELECTED);
        LocalDate today = LocalDate.now();
        return quotes.stream()
                .filter(quote -> QuoteRules.isSelected(quote) && !QuoteRules.isExpired(quote, today) && QuoteRules.hasValidAmount(quote))
                .map(Quote::getId)
                .findFirst()
                .orElse(null);
    }

    private List<ReviewableBookingDto> reviewableForCurrentCustomer(Long venueId) {
        User user = CurrentUserHolder.get();
        if (user == null || user.getRole() != Role.CUSTOMER) {
            return List.of();
        }
        return bookingRepository.findByCustomer_IdAndVenue_IdOrderByCreatedAtDesc(user.getId(), venueId).stream()
                .filter(ReviewRules::isCompleted)
                .map(booking -> ReviewableBookingDto.builder()
                        .bookingId(booking.getId())
                        .venueId(venueId)
                        .venueName(booking.getVenue().getName())
                        .eventDate(booking.getBookingDate())
                        .reviewed(reviewRepository.existsByBooking_Id(booking.getId()))
                        .photoCount((int) customerPhotoRepository.countByBooking_Id(booking.getId()))
                        .build())
                .toList();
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
