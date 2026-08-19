package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.CreateQuoteRequest;
import com.bookmyoccasion.dto.QuoteDto;
import com.bookmyoccasion.entity.Lead;
import com.bookmyoccasion.entity.Quote;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.VenueImage;
import com.bookmyoccasion.enums.LeadStatus;
import com.bookmyoccasion.enums.QuoteStatus;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.BadRequestException;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.repository.LeadRepository;
import com.bookmyoccasion.repository.QuoteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class QuoteService {

    private final QuoteRepository quoteRepository;
    private final LeadRepository leadRepository;
    private final AuthService authService;

    public QuoteService(QuoteRepository quoteRepository, LeadRepository leadRepository, AuthService authService) {
        this.quoteRepository = quoteRepository;
        this.leadRepository = leadRepository;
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

        lead.setStatus(LeadStatus.QUOTED);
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
    public List<QuoteDto> forVenue(Long venueId) {
        authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        return quoteRepository.findByVenue_IdOrderByCreatedAtDesc(venueId).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<QuoteDto> forRequirement(Long requirementId) {
        authService.requireUser();
        return quoteRepository.findByLead_Requirement_IdOrderByTotalAmountAsc(requirementId).stream()
                .map(this::toDto)
                .toList();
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
