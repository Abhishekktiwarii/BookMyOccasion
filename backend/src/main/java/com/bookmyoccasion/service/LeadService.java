package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.LeadDto;
import com.bookmyoccasion.dto.RequestLeadRequest;
import com.bookmyoccasion.dto.RequestQuotesRequest;
import com.bookmyoccasion.dto.RequestQuotesResponse;
import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.Lead;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.enums.LeadStatus;
import com.bookmyoccasion.enums.RequirementStatus;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.BadRequestException;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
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

    public LeadService(
            LeadRepository leadRepository,
            QuoteRepository quoteRepository,
            VenueRepository venueRepository,
            EventRequirementRepository requirementRepository,
            EventRequirementService requirementService,
            MatchingService matchingService,
            AuthService authService
    ) {
        this.leadRepository = leadRepository;
        this.quoteRepository = quoteRepository;
        this.venueRepository = venueRepository;
        this.requirementRepository = requirementRepository;
        this.requirementService = requirementService;
        this.matchingService = matchingService;
        this.authService = authService;
    }

    @Transactional
    public RequestQuotesResponse requestLead(RequestLeadRequest request) {
        User customer = authService.requireRole(Role.CUSTOMER, Role.ADMIN);
        if (request.getCustomerId() != null
                && customer.getRole() == Role.CUSTOMER
                && !request.getCustomerId().equals(customer.getId())) {
            throw new ForbiddenException("You can only request quotes for your own account.");
        }
        EventRequirement requirement = requirementService.getEntity(request.getEventRequirementId());
        assertOwnsRequirement(customer, requirement);
        Venue preferred = venueRepository.findById(request.getPreferredVenueId())
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
        preferred.getFacilities().size();
        List<Venue> targets = LeadTargetSelector.select(rankedMatches(requirement), preferred, MatchingWeights.TOP_N);
        return persistLeads(requirement, targets, preferred.getId());
    }

    @Transactional
    public RequestQuotesResponse requestQuotes(RequestQuotesRequest request) {
        User customer = authService.requireRole(Role.CUSTOMER, Role.ADMIN);
        EventRequirement requirement = requirementService.getEntity(request.getRequirementId());
        assertOwnsRequirement(customer, requirement);
        List<Venue> targets;
        Long preferredId = null;
        if (request.getVenueIds() != null && !request.getVenueIds().isEmpty()) {
            targets = venueRepository.findAllById(request.getVenueIds()).stream()
                    .limit(MatchingWeights.TOP_N)
                    .toList();
            if (!targets.isEmpty()) {
                preferredId = targets.getFirst().getId();
            }
        } else {
            targets = LeadTargetSelector.select(rankedMatches(requirement), null, MatchingWeights.TOP_N);
        }
        return persistLeads(requirement, targets, preferredId);
    }

    @Transactional(readOnly = true)
    public List<LeadDto> partnerLeads() {
        User partner = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        List<Lead> leads = partner.getRole() == Role.ADMIN
                ? leadRepository.findAllByOrderByCreatedAtDesc()
                : leadRepository.findByVenue_Owner_IdOrderByCreatedAtDesc(partner.getId());
        return leads.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<LeadDto> forCustomer(Long customerId) {
        User user = authService.requireUser();
        if (user.getRole() != Role.ADMIN && !user.getId().equals(customerId)) {
            throw new ForbiddenException("You can only view your own enquiries.");
        }
        return requirementRepository.findByCustomer_IdOrderByCreatedAtDesc(customerId).stream()
                .flatMap(req -> leadRepository.findByRequirement_IdOrderByCreatedAtDesc(req.getId()).stream())
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LeadDto> customerLeads() {
        return forCustomer(authService.requireUser().getId());
    }

    @Transactional(readOnly = true)
    public List<LeadDto> forVenue(Long venueId) {
        User partner = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        Venue venue = venueRepository.findWithOwnerById(venueId)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
        assertOwnsVenue(partner, venue);
        return leadRepository.findByVenue_IdOrderByCreatedAtDesc(venueId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public LeadDto get(Long id) {
        Lead lead = loadOwnedLead(id, false);
        return toDto(lead);
    }

    @Transactional
    public LeadDto markViewed(Long id) {
        Lead lead = loadOwnedLead(id, true);
        if (lead.getStatus() == LeadStatus.NEW) {
            lead.setStatus(LeadStatus.VIEWED);
            leadRepository.save(lead);
        }
        return toDto(lead);
    }

    @Transactional
    public LeadDto reject(Long id) {
        Lead lead = loadOwnedLead(id, true);
        if (lead.getStatus() == LeadStatus.QUOTE_SENT) {
            throw new BadRequestException("A quote has already been sent for this lead.");
        }
        if (lead.getStatus() != LeadStatus.REJECTED && lead.getStatus() != LeadStatus.EXPIRED) {
            lead.setStatus(LeadStatus.REJECTED);
            leadRepository.save(lead);
        }
        return toDto(lead);
    }

    private RequestQuotesResponse persistLeads(EventRequirement requirement, List<Venue> targets, Long preferredId) {
        List<Lead> existing = leadRepository.findByRequirement_IdOrderByCreatedAtDesc(requirement.getId());
        for (Venue venue : targets) {
            Lead lead = existing.stream()
                    .filter(item -> item.getVenue().getId().equals(venue.getId()))
                    .findFirst()
                    .orElse(null);
            if (lead == null) {
                if (leadRepository.existsByRequirement_IdAndVenue_Id(requirement.getId(), venue.getId())) {
                    continue;
                }
                lead = new Lead();
                lead.setRequirement(requirement);
                lead.setVenue(venue);
                lead.setStatus(LeadStatus.NEW);
            }
            lead.setPreferred(preferredId != null && preferredId.equals(venue.getId()));
            leadRepository.save(lead);
        }

        requirement.setStatus(RequirementStatus.QUOTES_REQUESTED);
        requirementRepository.save(requirement);

        int count = leadRepository.findByRequirement_IdOrderByCreatedAtDesc(requirement.getId()).size();
        return RequestQuotesResponse.builder()
                .requirementId(requirement.getId())
                .eventType(requirement.getEventType())
                .city(requirement.getCity())
                .eventDate(requirement.getEventDate())
                .guestCount(requirement.getGuestCount())
                .minBudget(requirement.getMinBudget())
                .maxBudget(requirement.getMaxBudget())
                .preferredVenueId(preferredId)
                .leadCount(count)
                .confirmationTitle("Your request has been sent!")
                .confirmationMessage("Your requirement has been shared with up to 6 highly relevant venues.")
                .leads(List.of())
                .build();
    }

    private List<Venue> rankedMatches(EventRequirement requirement) {
        List<Venue> venues = venueRepository.findAll();
        venues.forEach(venue -> venue.getFacilities().size());
        return matchingService.recommend(requirement, venues).stream()
                .map(MatchingService.ScoredVenue::venue)
                .toList();
    }

    private Lead loadOwnedLead(Long id, boolean partnerOnly) {
        User user = authService.requireUser();
        Lead lead = leadRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found"));
        lead.getRequirement().getFacilities().size();
        boolean owner = lead.getVenue().getOwner() != null && lead.getVenue().getOwner().getId().equals(user.getId());
        boolean customer = lead.getRequirement().getCustomer().getId().equals(user.getId());
        boolean admin = user.getRole() == Role.ADMIN;
        if (partnerOnly) {
            if (!owner && !admin) {
                throw new ForbiddenException("You cannot update this lead.");
            }
            return lead;
        }
        if (!owner && !customer && !admin) {
            throw new ForbiddenException("You cannot view this lead.");
        }
        return lead;
    }

    private void assertOwnsRequirement(User customer, EventRequirement requirement) {
        if (!requirement.getCustomer().getId().equals(customer.getId()) && customer.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You can only request quotes for your own event.");
        }
    }

    private void assertOwnsVenue(User partner, Venue venue) {
        boolean owner = venue.getOwner() != null && venue.getOwner().getId().equals(partner.getId());
        if (!owner && partner.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You can only view leads for your own venue.");
        }
    }

    LeadDto toDto(Lead lead) {
        EventRequirement requirement = lead.getRequirement();
        Venue venue = lead.getVenue();
        var quote = quoteRepository.findByLead_Id(lead.getId());
        boolean quoted = quote.isPresent() || lead.getStatus() == LeadStatus.QUOTE_SENT;
        List<String> facilities = requirement.getFacilities() == null
                ? List.of()
                : new ArrayList<>(requirement.getFacilities());
        return LeadDto.builder()
                .id(lead.getId())
                .requirementId(requirement.getId())
                .venueId(venue.getId())
                .venueName(venue.getName())
                .venueCity(venue.getCity())
                .customerId(requirement.getCustomer().getId())
                .customerName(requirement.getCustomer().getName())
                .eventType(requirement.getEventType())
                .city(requirement.getCity())
                .eventDate(requirement.getEventDate())
                .guestCount(requirement.getGuestCount())
                .minBudget(requirement.getMinBudget())
                .maxBudget(requirement.getMaxBudget())
                .requirements(requirement.getRequirements())
                .facilities(facilities)
                .status(lead.getStatus())
                .createdAt(lead.getCreatedAt())
                .quoted(quoted)
                .preferred(lead.isPreferred())
                .quoteId(quote.map(q -> q.getId()).orElse(null))
                .quoteStatus(quote.map(q -> q.getStatus()).orElse(null))
                .build();
    }
}
