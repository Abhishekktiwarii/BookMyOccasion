package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.CreateQuoteRequest;
import com.bookmyoccasion.dto.QuoteDto;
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
        User user = authService.requireUser();
        Quote quote = quoteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quote not found"));
        quote.getVenue().getImages().size();
        quote.getLead().getRequirement().getEventType();
        boolean customer = quote.getCustomer().getId().equals(user.getId());
        boolean owner = quote.getVenue().getOwner() != null && quote.getVenue().getOwner().getId().equals(user.getId());
        boolean admin = user.getRole() == Role.ADMIN;
        if (!customer && !owner && !admin) {
            throw new ForbiddenException("You cannot view this quote.");
        }
        return toDto(quote);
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

    public QuoteDto toDto(Quote quote) {
        String image = quote.getVenue().getImages().stream()
                .filter(VenueImage::isPrimary)
                .map(VenueImage::getImageUrl)
                .findFirst()
                .orElse(null);
        return QuoteDto.builder()
                .id(quote.getId())
                .leadId(quote.getLead().getId())
                .venueId(quote.getVenue().getId())
                .venueName(quote.getVenue().getName())
                .venueCity(quote.getVenue().getCity())
                .venueImageUrl(image)
                .customerId(quote.getCustomer().getId())
                .customerName(quote.getCustomer().getName())
                .requirementId(quote.getLead().getRequirement().getId())
                .eventType(quote.getLead().getRequirement().getEventType())
                .totalAmount(quote.getTotalAmount())
                .cateringIncluded(quote.isCateringIncluded())
                .decorationIncluded(quote.isDecorationIncluded())
                .parkingIncluded(quote.isParkingIncluded())
                .notes(quote.getNotes())
                .validUntil(quote.getValidUntil())
                .status(quote.getStatus())
                .createdAt(quote.getCreatedAt())
                .eventDate(quote.getLead().getRequirement().getEventDate())
                .guestCount(quote.getLead().getRequirement().getGuestCount())
                .build();
    }
}
