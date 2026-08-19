package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.LeadDto;
import com.bookmyoccasion.dto.RequestQuotesRequest;
import com.bookmyoccasion.dto.RequestQuotesResponse;
import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.Lead;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.enums.LeadStatus;
import com.bookmyoccasion.enums.RequirementStatus;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.mapper.EntityMapper;
import com.bookmyoccasion.repository.EventRequirementRepository;
import com.bookmyoccasion.repository.LeadRepository;
import com.bookmyoccasion.repository.QuoteRepository;
import com.bookmyoccasion.repository.VenueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class LeadService {

    private final LeadRepository leadRepository;
    private final QuoteRepository quoteRepository;
    private final VenueRepository venueRepository;
    private final EventRequirementRepository requirementRepository;
    private final EventRequirementService requirementService;
    private final MatchingService matchingService;
    private final AuthService authService;
    private final EntityMapper mapper;

    public LeadService(
            LeadRepository leadRepository,
            QuoteRepository quoteRepository,
            VenueRepository venueRepository,
            EventRequirementRepository requirementRepository,
            EventRequirementService requirementService,
            MatchingService matchingService,
            AuthService authService,
            EntityMapper mapper
    ) {
        this.leadRepository = leadRepository;
        this.quoteRepository = quoteRepository;
        this.venueRepository = venueRepository;
        this.requirementRepository = requirementRepository;
        this.requirementService = requirementService;
        this.matchingService = matchingService;
        this.authService = authService;
        this.mapper = mapper;
    }

    @Transactional
    public RequestQuotesResponse requestQuotes(RequestQuotesRequest request) {
        User customer = authService.requireRole(Role.CUSTOMER, Role.ADMIN);
        EventRequirement requirement = requirementService.getEntity(request.getRequirementId());
        if (!requirement.getCustomer().getId().equals(customer.getId()) && customer.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You can only request quotes for your own event");
        }

        List<Venue> venues = resolveTargetVenues(requirement, request.getVenueIds());
        List<Lead> created = new ArrayList<>();
        for (Venue venue : venues) {
            if (leadRepository.existsByRequirement_IdAndVenue_Id(requirement.getId(), venue.getId())) {
                continue;
            }
            Lead lead = new Lead();
            lead.setRequirement(requirement);
            lead.setVenue(venue);
            lead.setStatus(LeadStatus.SENT);
            created.add(leadRepository.save(lead));
        }

        requirement.setStatus(RequirementStatus.QUOTES_REQUESTED);
        requirementRepository.save(requirement);

        List<LeadDto> allLeads = leadRepository.findByRequirement_IdOrderByCreatedAtDesc(requirement.getId())
                .stream()
                .map(this::toDto)
                .toList();

        int count = allLeads.size();
        String confirmation = count == 1
                ? "Your requirement has been sent to 1 highly relevant venue."
                : "Your requirement has been sent to " + count + " highly relevant venues.";

        return RequestQuotesResponse.builder()
                .requirementId(requirement.getId())
                .leadCount(count)
                .confirmationMessage(confirmation)
                .leads(allLeads)
                .build();
    }

    @Transactional(readOnly = true)
    public List<LeadDto> partnerLeads() {
        User partner = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        List<Lead> leads = partner.getRole() == Role.ADMIN
                ? leadRepository.findAll()
                : leadRepository.findByVenue_Owner_IdOrderByCreatedAtDesc(partner.getId());
        return leads.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<LeadDto> customerLeads() {
        User user = authService.requireUser();
        return requirementRepository.findByCustomer_IdOrderByCreatedAtDesc(user.getId()).stream()
                .flatMap(req -> leadRepository.findByRequirement_IdOrderByCreatedAtDesc(req.getId()).stream())
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public LeadDto get(Long id) {
        User user = authService.requireUser();
        Lead lead = leadRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found"));
        boolean owner = lead.getVenue().getOwner() != null && lead.getVenue().getOwner().getId().equals(user.getId());
        boolean customer = lead.getRequirement().getCustomer().getId().equals(user.getId());
        boolean admin = user.getRole() == Role.ADMIN;
        if (!owner && !customer && !admin) {
            throw new ForbiddenException("You cannot view this lead");
        }
        if (owner && lead.getStatus() == LeadStatus.SENT) {
            lead.setStatus(LeadStatus.VIEWED);
            leadRepository.save(lead);
        }
        return toDto(lead);
    }

    private List<Venue> resolveTargetVenues(EventRequirement requirement, List<Long> venueIds) {
        if (venueIds != null && !venueIds.isEmpty()) {
            return venueRepository.findAllById(venueIds);
        }
        List<Venue> all = venueRepository.findAll();
        all.forEach(venue -> venue.getFacilities().size());
        return matchingService.recommend(requirement, all).stream()
                .map(MatchingService.ScoredVenue::venue)
                .toList();
    }

    private LeadDto toDto(Lead lead) {
        EventRequirement requirement = lead.getRequirement();
        Venue venue = lead.getVenue();
        boolean quoted = quoteRepository.findByLead_Id(lead.getId()).isPresent();
        return LeadDto.builder()
                .id(lead.getId())
                .requirementId(requirement.getId())
                .venueId(venue.getId())
                .venueName(venue.getName())
                .venueCity(venue.getCity())
                .customerName(requirement.getCustomer().getName())
                .eventType(requirement.getEventType())
                .city(requirement.getCity())
                .eventDate(requirement.getEventDate())
                .guestCount(requirement.getGuestCount())
                .minBudget(requirement.getMinBudget())
                .maxBudget(requirement.getMaxBudget())
                .requirements(requirement.getRequirements())
                .facilities(requirement.getFacilities())
                .status(lead.getStatus())
                .createdAt(lead.getCreatedAt())
                .quoted(quoted)
                .build();
    }
}
