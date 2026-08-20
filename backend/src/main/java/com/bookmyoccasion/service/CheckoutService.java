package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.AvailabilityResponse;
import com.bookmyoccasion.dto.BookingDto;
import com.bookmyoccasion.dto.CheckoutResponse;
import com.bookmyoccasion.dto.InvoiceDto;
import com.bookmyoccasion.dto.PaymentDto;
import com.bookmyoccasion.dto.ProcessPaymentRequest;
import com.bookmyoccasion.entity.Booking;
import com.bookmyoccasion.entity.EventRequirement;
import com.bookmyoccasion.entity.Invoice;
import com.bookmyoccasion.entity.Payment;
import com.bookmyoccasion.entity.Quote;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.enums.BookingStatus;
import com.bookmyoccasion.enums.PaymentType;
import com.bookmyoccasion.enums.QuoteStatus;
import com.bookmyoccasion.enums.RequirementStatus;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.BadRequestException;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.repository.BookingRepository;
import com.bookmyoccasion.repository.EventRequirementRepository;
import com.bookmyoccasion.repository.InvoiceRepository;
import com.bookmyoccasion.repository.PaymentRepository;
import com.bookmyoccasion.repository.QuoteRepository;
import com.bookmyoccasion.repository.VenueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Year;

@Service
public class CheckoutService {

    private final QuoteRepository quoteRepository;
    private final VenueRepository venueRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;
    private final EventRequirementRepository requirementRepository;
    private final AuthService authService;
    private final CommissionService commissionService;
    private final PaymentService paymentService;
    private final WalletService walletService;
    private final BookingService bookingService;

    public CheckoutService(
            QuoteRepository quoteRepository,
            VenueRepository venueRepository,
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository,
            InvoiceRepository invoiceRepository,
            EventRequirementRepository requirementRepository,
            AuthService authService,
            CommissionService commissionService,
            PaymentService paymentService,
            WalletService walletService,
            BookingService bookingService
    ) {
        this.quoteRepository = quoteRepository;
        this.venueRepository = venueRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.invoiceRepository = invoiceRepository;
        this.requirementRepository = requirementRepository;
        this.authService = authService;
        this.commissionService = commissionService;
        this.paymentService = paymentService;
        this.walletService = walletService;
        this.bookingService = bookingService;
    }

    @Transactional(readOnly = true)
    public AvailabilityResponse availability(Long venueId, LocalDate eventDate) {
        authService.requireUser();
        Venue venue = venueRepository.findById(venueId)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
        boolean available = isAvailable(venueId, eventDate);
        return AvailabilityResponse.builder()
                .available(available)
                .venueId(venue.getId())
                .venueName(venue.getName())
                .eventDate(eventDate)
                .message(available ? null : "This venue is already booked for this date.")
                .build();
    }

    @Transactional
    public CheckoutResponse process(ProcessPaymentRequest request) {
        User customer = authService.requireRole(Role.CUSTOMER, Role.ADMIN);
        Quote quote = quoteRepository.findDetailedById(request.getQuoteId())
                .orElseThrow(() -> new ResourceNotFoundException("Quote not found"));
        quote.getLead().getRequirement().getFacilities().size();

        Long customerId = customer.getRole() == Role.ADMIN ? quote.getCustomer().getId() : customer.getId();
        if (!quote.getCustomer().getId().equals(customerId) && customer.getRole() != Role.ADMIN) {
            throw new ForbiddenException("This quote does not belong to your event.");
        }
        if (bookingRepository.existsByQuote_Id(quote.getId())) {
            throw new BadRequestException("A booking already exists for this quote.");
        }
        boolean siblingBooked = quoteRepository.findByLead_Requirement_IdAndStatus(
                        quote.getLead().getRequirement().getId(), QuoteStatus.BOOKED).stream()
                .anyMatch(item -> !item.getId().equals(quote.getId()));
        String reason = QuoteRules.summaryBlockReason(quote, customerId, siblingBooked, LocalDate.now());
        if (reason != null) {
            if ("This quote does not belong to your event.".equals(reason)) {
                throw new ForbiddenException(reason);
            }
            throw new BadRequestException(reason);
        }
        if (!QuoteRules.isSelected(quote)) {
            throw new BadRequestException("Select this quote before continuing.");
        }

        EventRequirement requirement = quote.getLead().getRequirement();
        Venue venue = venueRepository.findByIdForUpdate(quote.getVenue().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));

        if (bookingRepository.existsByEventRequirement_IdAndStatusIn(requirement.getId(), BookingStatus.occupying())) {
            throw new BadRequestException("A confirmed booking already exists for this event.");
        }
        if (!isAvailable(venue.getId(), requirement.getEventDate())) {
            throw new BadRequestException("This venue is already booked for this date.");
        }

        CommissionService.Breakdown split = commissionService.breakdown(quote.getTotalAmount(), request.getPaymentType());
        Payment payment = paymentService.charge(quote.getCustomer(), split.customerPayment(), split.paymentType());
        if (payment.getStatus() != com.bookmyoccasion.enums.PaymentStatus.SUCCESS) {
            throw new BadRequestException("Payment could not be completed.");
        }

        Booking booking = new Booking();
        booking.setCustomer(quote.getCustomer());
        booking.setVenue(venue);
        booking.setQuote(quote);
        booking.setEventRequirement(requirement);
        booking.setBookingAmount(split.venueValue());
        booking.setTotalVenueValue(split.venueValue());
        booking.setAmountPaid(split.customerPayment());
        booking.setBalanceAmount(split.remainingDirect());
        booking.setManchCommission(split.commission());
        booking.setVenueHeldAmount(split.venueHeld());
        booking.setPaymentType(split.paymentType());
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setBookingDate(requirement.getEventDate());
        booking = bookingRepository.save(booking);

        payment.setBooking(booking);
        paymentRepository.save(payment);

        quote.setStatus(QuoteStatus.BOOKED);
        quoteRepository.save(quote);
        requirement.setStatus(RequirementStatus.BOOKED);
        requirementRepository.save(requirement);

        walletService.holdForBooking(booking, split.venueHeld(), split.commission());
        Invoice invoice = createInvoice(booking, split);

        return CheckoutResponse.builder()
                .booking(bookingService.toDto(booking, invoice, payment))
                .payment(toPaymentDto(payment))
                .invoice(toInvoiceDto(invoice, booking))
                .build();
    }

    public PaymentDto toPaymentDto(Payment payment) {
        return PaymentDto.builder()
                .id(payment.getId())
                .bookingId(payment.getBooking() == null ? null : payment.getBooking().getId())
                .customerId(payment.getCustomer().getId())
                .amount(payment.getAmount())
                .paymentType(payment.getPaymentType())
                .status(payment.getStatus())
                .transactionReference(payment.getTransactionReference())
                .provider(payment.getProvider())
                .createdAt(payment.getCreatedAt())
                .build();
    }

    public InvoiceDto toInvoiceDto(Invoice invoice, Booking booking) {
        return InvoiceDto.builder()
                .id(invoice.getId())
                .invoiceNumber(invoice.getInvoiceNumber())
                .bookingId(booking.getId())
                .customerId(invoice.getCustomer().getId())
                .customerName(invoice.getCustomer().getName())
                .venueId(invoice.getVenue().getId())
                .venueName(invoice.getVenue().getName())
                .eventType(booking.getEventRequirement().getEventType())
                .eventDate(booking.getBookingDate())
                .guestCount(booking.getEventRequirement().getGuestCount())
                .totalAmount(invoice.getTotalAmount())
                .amountPaid(invoice.getAmountPaid())
                .balanceAmount(invoice.getBalanceAmount())
                .commission(invoice.getCommission())
                .paymentType(invoice.getPaymentType())
                .paymentTypeLabel(paymentLabel(invoice.getPaymentType()))
                .status(booking.getStatus().name())
                .issuedAt(invoice.getIssuedAt())
                .build();
    }

    private Invoice createInvoice(Booking booking, CommissionService.Breakdown split) {
        Invoice invoice = new Invoice();
        invoice.setBooking(booking);
        invoice.setCustomer(booking.getCustomer());
        invoice.setVenue(booking.getVenue());
        invoice.setTotalAmount(split.venueValue());
        invoice.setAmountPaid(split.customerPayment());
        invoice.setBalanceAmount(split.remainingDirect());
        invoice.setCommission(split.commission());
        invoice.setPaymentType(split.paymentType());
        invoice.setInvoiceNumber("TMP-" + java.util.UUID.randomUUID());
        invoice = invoiceRepository.save(invoice);
        invoice.setInvoiceNumber("MANCH-INV-" + Year.now().getValue() + "-" + String.format("%05d", invoice.getId()));
        return invoiceRepository.save(invoice);
    }

    private boolean isAvailable(Long venueId, LocalDate eventDate) {
        if (venueId == null || eventDate == null) {
            return false;
        }
        return !bookingRepository.existsByVenue_IdAndBookingDateAndStatusIn(venueId, eventDate, BookingStatus.occupying());
    }

    static String paymentLabel(PaymentType type) {
        if (type == PaymentType.FULL_PAYMENT) {
            return "100% Full Payment";
        }
        return "10% Booking Amount";
    }
}
