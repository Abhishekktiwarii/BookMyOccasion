package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.BookingDto;
import com.bookmyoccasion.dto.CreateBookingRequest;
import com.bookmyoccasion.entity.Booking;
import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.Quote;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.enums.BookingStatus;
import com.bookmyoccasion.enums.QuoteStatus;
import com.bookmyoccasion.enums.RequirementStatus;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.BadRequestException;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.repository.BookingRepository;
import com.bookmyoccasion.repository.EventRequirementRepository;
import com.bookmyoccasion.repository.QuoteRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final QuoteRepository quoteRepository;
    private final EventRequirementRepository requirementRepository;
    private final AuthService authService;
    private final BigDecimal commissionRate;

    public BookingService(
            BookingRepository bookingRepository,
            QuoteRepository quoteRepository,
            EventRequirementRepository requirementRepository,
            AuthService authService,
            @Value("${app.commission-rate:0.07}") double commissionRate
    ) {
        this.bookingRepository = bookingRepository;
        this.quoteRepository = quoteRepository;
        this.requirementRepository = requirementRepository;
        this.authService = authService;
        this.commissionRate = BigDecimal.valueOf(commissionRate);
    }

    @Transactional
    public BookingDto acceptQuote(CreateBookingRequest request) {
        User customer = authService.requireRole(Role.CUSTOMER, Role.ADMIN);
        Quote quote = quoteRepository.findById(request.getQuoteId())
                .orElseThrow(() -> new ResourceNotFoundException("Quote not found"));

        if (!quote.getCustomer().getId().equals(customer.getId()) && customer.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You can only accept quotes sent to you");
        }
        if (quote.getStatus() == QuoteStatus.ACCEPTED) {
            return toDto(bookingRepository.findByQuote_Id(quote.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Booking not found")));
        }
        if (quote.getStatus() != QuoteStatus.SENT) {
            throw new BadRequestException("This quote can no longer be accepted");
        }
        if (bookingRepository.findByQuote_Id(quote.getId()).isPresent()) {
            throw new BadRequestException("A booking already exists for this quote");
        }

        EventRequirement requirement = quote.getLead().getRequirement();
        BigDecimal amount = quote.getTotalAmount();
        BigDecimal commission = amount.multiply(commissionRate).setScale(2, RoundingMode.HALF_UP);

        Booking booking = new Booking();
        booking.setCustomer(quote.getCustomer());
        booking.setVenue(quote.getVenue());
        booking.setQuote(quote);
        booking.setEventRequirement(requirement);
        booking.setBookingAmount(amount);
        booking.setManchCommission(commission);
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setBookingDate(requirement.getEventDate());

        quote.setStatus(QuoteStatus.ACCEPTED);
        quoteRepository.save(quote);

        quoteRepository.findByLead_Requirement_IdOrderByTotalAmountAsc(requirement.getId()).forEach(other -> {
            if (!other.getId().equals(quote.getId()) && other.getStatus() == QuoteStatus.SENT) {
                other.setStatus(QuoteStatus.REJECTED);
                quoteRepository.save(other);
            }
        });

        requirement.setStatus(RequirementStatus.BOOKED);
        requirementRepository.save(requirement);

        return toDto(bookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public BookingDto get(Long id) {
        User user = authService.requireUser();
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        boolean allowed = user.getRole() == Role.ADMIN
                || booking.getCustomer().getId().equals(user.getId())
                || (booking.getVenue().getOwner() != null && booking.getVenue().getOwner().getId().equals(user.getId()));
        if (!allowed) {
            throw new ForbiddenException("You cannot view this booking");
        }
        return toDto(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingDto> forCustomer(Long customerId) {
        User user = authService.requireUser();
        if (user.getRole() != Role.ADMIN && !user.getId().equals(customerId)) {
            throw new ForbiddenException("You can only view your own bookings");
        }
        return bookingRepository.findByCustomer_IdOrderByCreatedAtDesc(customerId).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<BookingDto> partnerBookings() {
        User user = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        List<Booking> bookings = user.getRole() == Role.ADMIN
                ? bookingRepository.findAll()
                : bookingRepository.findByVenue_Owner_IdOrderByCreatedAtDesc(user.getId());
        return bookings.stream().map(this::toDto).toList();
    }

    private BookingDto toDto(Booking booking) {
        return BookingDto.builder()
                .id(booking.getId())
                .customerId(booking.getCustomer().getId())
                .customerName(booking.getCustomer().getName())
                .venueId(booking.getVenue().getId())
                .venueName(booking.getVenue().getName())
                .venueCity(booking.getVenue().getCity())
                .quoteId(booking.getQuote().getId())
                .eventRequirementId(booking.getEventRequirement().getId())
                .bookingAmount(booking.getBookingAmount())
                .manchCommission(booking.getManchCommission())
                .platformCommission(booking.getManchCommission())
                .commissionRate(commissionRate)
                .status(booking.getStatus())
                .bookingDate(booking.getBookingDate())
                .createdAt(booking.getCreatedAt())
                .build();
    }
}
