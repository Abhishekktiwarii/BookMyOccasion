package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.BookingSummaryDto;
import com.bookmyoccasion.dto.CreateQuoteRequest;
import com.bookmyoccasion.dto.QuoteDto;
import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.Lead;
import com.bookmyoccasion.entity.Quote;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.entity.VenueImage;
import com.bookmyoccasion.enums.LeadStatus;
import com.bookmyoccasion.enums.QuoteStatus;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.BadRequestException;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.repository.LeadRepository;
import com.bookmyoccasion.repository.QuoteRepository;
import com.bookmyoccasion.repository.VenueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class QuoteService {

    private final QuoteRepository quoteRepository;
    private final LeadRepository leadRepository;
    private final VenueRepository venueRepository;
    private final AuthService authService;

    public QuoteService(
            QuoteRepository quoteRepository,
            LeadRepository leadRepository,
            VenueRepository venueRepository,
            AuthService authService
    ) {
        this.quoteRepository = quoteRepository;
        this.leadRepository = leadRepository;
        this.venueRepository = venueRepository;
        this.authService = authService;
    }

    @Transactional
    public QuoteDto create(CreateQuoteRequest request) {
        User partner = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        Lead lead = leadRepository.findDetailedById(request.getLeadId())
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found"));

        boolean ownsVenue = lead.getVenue().getOwner() != null && lead.getVenue().getOwner().getId().equals(partner.getId());
        if (!ownsVenue && partner.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You can only quote for your own venue");
        }
        if (lead.getStatus() == LeadStatus.REJECTED || lead.getStatus() == LeadStatus.EXPIRED) {
            throw new BadRequestException("This lead is no longer available to quote.");
        }
        if (quoteRepository.findByLead_Id(lead.getId()).isPresent()) {
            throw new BadRequestException("A quote has already been sent for this lead");
        }

        Quote quote = new Quote();
        quote.setLead(lead);
        quote.setVenue(lead.getVenue());
        quote.setCustomer(lead.getRequirement().getCustomer());
        quote.setTotalAmount(request.getTotalAmount());
        quote.setCateringIncluded(request.isCateringIncluded());
        quote.setDecorationIncluded(request.isDecorationIncluded());
        quote.setParkingIncluded(request.isParkingIncluded());
        quote.setNotes(request.getNotes());
        quote.setValidUntil(request.getValidUntil() == null ? LocalDate.now().plusDays(14) : request.getValidUntil());
        quote.setStatus(QuoteStatus.SENT);

        lead.setStatus(LeadStatus.QUOTE_SENT);
        leadRepository.save(lead);
        return toDto(quoteRepository.save(quote));
    }

    @Transactional(readOnly = true)
    public List<QuoteDto> forCustomer(Long customerId) {
        User user = authService.requireUser();
        if (user.getRole() != Role.ADMIN && !user.getId().equals(customerId)) {
            throw new ForbiddenException("You can only view your own quotes");
        }
        return quoteRepository.findByCustomer_IdOrderByCreatedAtDesc(customerId).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<QuoteDto> myQuotes() {
        User user = authService.requireUser();
        if (user.getRole() == Role.VENUE_PARTNER) {
            return quoteRepository.findByVenue_Owner_IdOrderByCreatedAtDesc(user.getId()).stream().map(this::toDto).toList();
        }
        return quoteRepository.findByCustomer_IdOrderByCreatedAtDesc(user.getId()).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public QuoteDto get(Long id) {
        return toDto(loadVisibleQuote(id));
    }

    @Transactional
    public QuoteDto select(Long quoteId) {
        User customer = authService.requireRole(Role.CUSTOMER, Role.ADMIN);
        Quote quote = loadQuote(quoteId);
        persistExpiry(quote);
        boolean siblingBooked = hasBookedSibling(quote);
        String reason = QuoteRules.selectionBlockReason(
                quote,
                customer.getRole() == Role.ADMIN ? quote.getCustomer().getId() : customer.getId(),
                siblingBooked,
                LocalDate.now()
        );
        if (reason != null) {
            if ("This quote does not belong to your event.".equals(reason)) {
                throw new ForbiddenException(reason);
            }
            throw new BadRequestException(reason);
        }
        if (QuoteRules.isSelected(quote)) {
            return toDto(quote);
        }
        Long requirementId = quote.getLead().getRequirement().getId();
        quoteRepository.findByLead_Requirement_IdAndStatus(requirementId, QuoteStatus.SELECTED).forEach(other -> {
            if (!other.getId().equals(quote.getId())) {
                other.setStatus(QuoteStatus.SENT);
                quoteRepository.save(other);
            }
        });
        quote.setStatus(QuoteStatus.SELECTED);
        return toDto(quoteRepository.save(quote));
    }

    @Transactional(readOnly = true)
    public BookingSummaryDto bookingSummary(Long quoteId) {
        User customer = authService.requireRole(Role.CUSTOMER, Role.ADMIN);
        Quote quote = loadQuote(quoteId);
        boolean siblingBooked = hasBookedSibling(quote) && !QuoteRules.isBooked(quote);
        String reason = QuoteRules.summaryBlockReason(
                quote,
                customer.getRole() == Role.ADMIN ? quote.getCustomer().getId() : customer.getId(),
                siblingBooked,
                LocalDate.now()
        );
        if (reason != null) {
            if ("This quote does not belong to your event.".equals(reason)) {
                throw new ForbiddenException(reason);
            }
            throw new BadRequestException(reason);
        }
        return toSummary(quote);
    }

    @Transactional(readOnly = true)
    public List<QuoteDto> forVenue(Long venueId) {
        User partner = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        Venue venue = venueRepository.findWithOwnerById(venueId)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
        boolean owner = venue.getOwner() != null && venue.getOwner().getId().equals(partner.getId());
        if (!owner && partner.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You can only view quotes for your own venue.");
        }
        return quoteRepository.findByVenue_IdOrderByCreatedAtDesc(venueId).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<QuoteDto> forRequirement(Long requirementId) {
        User user = authService.requireUser();
        List<Quote> quotes = quoteRepository.findByLead_Requirement_IdOrderByTotalAmountAsc(requirementId);
        if (user.getRole() == Role.ADMIN) {
            return quotes.stream().map(this::toDto).toList();
        }
        if (user.getRole() == Role.CUSTOMER) {
            if (quotes.stream().anyMatch(quote -> !quote.getCustomer().getId().equals(user.getId()))) {
                throw new ForbiddenException("You can only view your own quotes");
            }
            return quotes.stream()
                    .filter(quote -> quote.getCustomer().getId().equals(user.getId()))
                    .map(this::toDto)
                    .toList();
        }
        if (user.getRole() == Role.VENUE_PARTNER) {
            return quotes.stream()
                    .filter(quote -> quote.getVenue().getOwner() != null
                            && quote.getVenue().getOwner().getId().equals(user.getId()))
                    .map(this::toDto)
                    .toList();
        }
        throw new ForbiddenException("You can only view your own quotes");
    }

    private Quote loadVisibleQuote(Long id) {
        User user = authService.requireUser();
        Quote quote = loadQuote(id);
        boolean customer = quote.getCustomer().getId().equals(user.getId());
        boolean owner = quote.getVenue().getOwner() != null && quote.getVenue().getOwner().getId().equals(user.getId());
        boolean admin = user.getRole() == Role.ADMIN;
        if (!customer && !owner && !admin) {
            throw new ForbiddenException("You cannot view this quote.");
        }
        return quote;
    }

    private Quote loadQuote(Long id) {
        Quote quote = quoteRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quote not found"));
        quote.getVenue().getImages().size();
        quote.getLead().getRequirement().getFacilities().size();
        return quote;
    }

    private boolean hasBookedSibling(Quote quote) {
        Long requirementId = quote.getLead().getRequirement().getId();
        return quoteRepository.findByLead_Requirement_IdAndStatus(requirementId, QuoteStatus.BOOKED).stream()
                .anyMatch(item -> !item.getId().equals(quote.getId()));
    }

    private void persistExpiry(Quote quote) {
        if (quote.getStatus() != QuoteStatus.EXPIRED && QuoteRules.isExpired(quote, LocalDate.now())) {
            quote.setStatus(QuoteStatus.EXPIRED);
            quoteRepository.save(quote);
        }
    }

    private BookingSummaryDto toSummary(Quote quote) {
        QuoteDto dto = toDto(quote);
        EventRequirement requirement = quote.getLead().getRequirement();
        Venue venue = quote.getVenue();
        return BookingSummaryDto.builder()
                .quote(dto)
                .venue(BookingSummaryDto.VenueBrief.builder()
                        .id(venue.getId())
                        .name(venue.getName())
                        .city(venue.getCity())
                        .area(venue.getArea())
                        .address(venue.getAddress())
                        .rating(venue.getRating())
                        .reviewCount(venue.getReviewCount())
                        .imageUrl(dto.getVenueImageUrl())
                        .build())
                .customer(BookingSummaryDto.CustomerBrief.builder()
                        .id(quote.getCustomer().getId())
                        .name(quote.getCustomer().getName())
                        .build())
                .requirement(BookingSummaryDto.RequirementBrief.builder()
                        .id(requirement.getId())
                        .eventType(requirement.getEventType())
                        .city(requirement.getCity())
                        .eventDate(requirement.getEventDate())
                        .guestCount(requirement.getGuestCount())
                        .minBudget(requirement.getMinBudget())
                        .maxBudget(requirement.getMaxBudget())
                        .requirements(requirement.getRequirements())
                        .facilities(dto.getFacilities())
                        .build())
                .bookingAmount(quote.getTotalAmount())
                .includedServices(BookingSummaryDto.IncludedServices.builder()
                        .catering(quote.isCateringIncluded())
                        .decoration(quote.isDecorationIncluded())
                        .parking(quote.isParkingIncluded())
                        .build())
                .quoteValidity(quote.getValidUntil())
                .selected(QuoteRules.isSelected(quote) || QuoteRules.isBooked(quote))
                .status(quote.getStatus())
                .build();
    }

    public QuoteDto toDto(Quote quote) {
        String image = quote.getVenue().getImages().stream()
                .filter(VenueImage::isPrimary)
                .map(VenueImage::getImageUrl)
                .findFirst()
                .orElse(null);
        EventRequirement requirement = quote.getLead().getRequirement();
        List<String> facilities = requirement.getFacilities() == null
                ? List.of()
                : new ArrayList<>(requirement.getFacilities());
        boolean expired = QuoteRules.isExpired(quote, LocalDate.now());
        boolean siblingBooked = false;
        try {
            siblingBooked = hasBookedSibling(quote);
        } catch (RuntimeException ignored) {
            siblingBooked = false;
        }
        boolean bookable = QuoteRules.selectionBlockReason(quote, quote.getCustomer().getId(), siblingBooked, LocalDate.now()) == null;
        return QuoteDto.builder()
                .id(quote.getId())
                .leadId(quote.getLead().getId())
                .venueId(quote.getVenue().getId())
                .venueName(quote.getVenue().getName())
                .venueCity(quote.getVenue().getCity())
                .venueArea(quote.getVenue().getArea())
                .venueAddress(quote.getVenue().getAddress())
                .venueRating(quote.getVenue().getRating())
                .venueReviewCount(quote.getVenue().getReviewCount())
                .venueImageUrl(image)
                .customerId(quote.getCustomer().getId())
                .customerName(quote.getCustomer().getName())
                .requirementId(requirement.getId())
                .eventType(requirement.getEventType())
                .city(requirement.getCity())
                .minBudget(requirement.getMinBudget())
                .maxBudget(requirement.getMaxBudget())
                .requirements(requirement.getRequirements())
                .facilities(facilities)
                .totalAmount(quote.getTotalAmount())
                .cateringIncluded(quote.isCateringIncluded())
                .decorationIncluded(quote.isDecorationIncluded())
                .parkingIncluded(quote.isParkingIncluded())
                .notes(quote.getNotes())
                .validUntil(quote.getValidUntil())
                .status(quote.getStatus())
                .selected(QuoteRules.isSelected(quote))
                .expired(expired)
                .bookable(bookable)
                .lifecycleStage(lifecycleStage(quote.getStatus(), expired))
                .createdAt(quote.getCreatedAt())
                .eventDate(requirement.getEventDate())
                .guestCount(requirement.getGuestCount())
                .build();
    }

    private String lifecycleStage(QuoteStatus status, boolean expired) {
        if (expired || status == QuoteStatus.EXPIRED) {
            return "EXPIRED";
        }
        if (status == QuoteStatus.BOOKED) {
            return "BOOKED";
        }
        if (status == QuoteStatus.SELECTED) {
            return "SELECTED";
        }
        if (status == QuoteStatus.REJECTED) {
            return "REJECTED";
        }
        return "UNDER_REVIEW";
    }
}
