package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.CreateEventRequirementRequest;
import com.bookmyoccasion.dto.EventRequirementDto;
import com.bookmyoccasion.dto.ParseRequirementRequest;
import com.bookmyoccasion.dto.RecommendationPageResponse;
import com.bookmyoccasion.dto.VenueRecommendationResponse;
import com.bookmyoccasion.dto.VenueSummaryDto;
import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.enums.RequirementStatus;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.BadRequestException;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.mapper.EntityMapper;
import com.bookmyoccasion.repository.EventRequirementRepository;
import com.bookmyoccasion.repository.UserRepository;
import com.bookmyoccasion.repository.VenueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EventRequirementService {

    private final EventRequirementRepository requirementRepository;
    private final VenueRepository venueRepository;
    private final UserRepository userRepository;
    private final MatchingService matchingService;
    private final EntityMapper mapper;
    private final AuthService authService;
    private final RequirementParserService parserService;

    public EventRequirementService(
            EventRequirementRepository requirementRepository,
            VenueRepository venueRepository,
            UserRepository userRepository,
            MatchingService matchingService,
            EntityMapper mapper,
            AuthService authService,
            RequirementParserService parserService
    ) {
        this.requirementRepository = requirementRepository;
        this.venueRepository = venueRepository;
        this.userRepository = userRepository;
        this.matchingService = matchingService;
        this.mapper = mapper;
        this.authService = authService;
        this.parserService = parserService;
    }

    @Transactional
    public EventRequirementDto create(CreateEventRequirementRequest request) {
        User customer = resolveCustomer(request);
        if (request.getMaxBudget().compareTo(request.getMinBudget()) < 0) {
            throw new BadRequestException("Max budget must be greater than or equal to min budget");
        }
        EventRequirement requirement = new EventRequirement();
        requirement.setCustomer(customer);
        requirement.setEventType(request.getEventType());
        requirement.setCity(request.getCity().trim());
        requirement.setEventDate(request.getEventDate());
        requirement.setGuestCount(request.getGuestCount());
        requirement.setMinBudget(request.getMinBudget());
        requirement.setMaxBudget(request.getMaxBudget());
        requirement.setRequirements(request.getRequirements());
        requirement.setFacilities(request.resolvedFacilities());
        requirement.setStatus(RequirementStatus.MATCHED);
        return mapper.toRequirementDto(requirementRepository.save(requirement));
    }

    @Transactional(readOnly = true)
    public EventRequirementDto get(Long id) {
        return mapper.toRequirementDto(getEntity(id));
    }

    @Transactional(readOnly = true)
    public List<EventRequirementDto> myRequirements() {
        User user = authService.requireUser();
        return requirementRepository.findByCustomer_IdOrderByCreatedAtDesc(user.getId()).stream()
                .map(mapper::toRequirementDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public RecommendationPageResponse recommendations(Long requirementId, int page, int size) {
        List<VenueRecommendationResponse> ranked = scored(requirementId).stream()
                .map(mapper::toVenueRecommendation)
                .toList();
        return RecommendationPageResponse.of(ranked, page, size);
    }

    @Transactional(readOnly = true)
    public List<VenueSummaryDto> recommendationSummaries(Long requirementId) {
        return scored(requirementId).stream()
                .limit(MatchingWeights.TOP_N)
                .map(mapper::toVenueSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public CreateEventRequirementRequest parseNaturalLanguage(ParseRequirementRequest request) {
        return parserService.parse(request.getText())
                .orElseThrow(() -> new BadRequestException(
                        "AI parsing is unavailable. Fill the structured form instead — matching still works without OpenAI."));
    }

    public boolean isParserAvailable() {
        return parserService.isAvailable();
    }

    public EventRequirement getEntity(Long id) {
        EventRequirement requirement = requirementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event requirement not found"));
        requirement.getFacilities().size();
        requirement.getCustomer().getName();
        return requirement;
    }

    private List<MatchingService.ScoredVenue> scored(Long requirementId) {
        EventRequirement requirement = getEntity(requirementId);
        List<Venue> venues = venueRepository.findByCityIgnoreCaseOrderByRatingDesc(requirement.getCity());
        venues.forEach(venue -> {
            venue.getFacilities().size();
            venue.getImages().size();
        });
        return matchingService.recommend(requirement, venues);
    }

    private User resolveCustomer(CreateEventRequirementRequest request) {
        User actor = authService.requireRole(Role.CUSTOMER, Role.ADMIN);
        if (request.getCustomerId() == null) {
            return actor;
        }
        if (actor.getRole() == Role.CUSTOMER && !request.getCustomerId().equals(actor.getId())) {
            throw new ForbiddenException("You can only create requirements for your own account.");
        }
        User customer = userRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        if (customer.getRole() != Role.CUSTOMER) {
            throw new BadRequestException("customerId must belong to a customer account.");
        }
        return customer;
    }
}
