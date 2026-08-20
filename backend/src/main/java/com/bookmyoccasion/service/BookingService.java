package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.BookingDto;
import com.bookmyoccasion.dto.CreateBookingRequest;
import com.bookmyoccasion.entity.Booking;
import com.bookmyoccasion.entity.Invoice;
import com.bookmyoccasion.entity.Payment;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.enums.BookingStatus;
import com.bookmyoccasion.enums.PaymentType;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.BadRequestException;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.repository.BookingRepository;
import com.bookmyoccasion.repository.InvoiceRepository;
import com.bookmyoccasion.repository.PaymentRepository;
import com.bookmyoccasion.repository.ReviewRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final InvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;
    private final ReviewRepository reviewRepository;
    private final AuthService authService;
    private final CommissionService commissionService;
    private final WalletService walletService;

    public BookingService(
            BookingRepository bookingRepository,
            InvoiceRepository invoiceRepository,
            PaymentRepository paymentRepository,
            ReviewRepository reviewRepository,
            AuthService authService,
            CommissionService commissionService,
            WalletService walletService
    ) {
        this.bookingRepository = bookingRepository;
        this.invoiceRepository = invoiceRepository;
        this.paymentRepository = paymentRepository;
        this.reviewRepository = reviewRepository;
        this.authService = authService;
        this.commissionService = commissionService;
        this.walletService = walletService;
    }

    @Transactional
    public BookingDto acceptQuote(CreateBookingRequest request) {
        throw new BadRequestException("Complete payment to confirm this booking.");
    }

    @Transactional(readOnly = true)
    public BookingDto get(Long id) {
        Booking booking = loadVisible(id);
        Invoice invoice = invoiceRepository.findByBooking_Id(id).orElse(null);
        Payment payment = paymentRepository.findByBooking_Id(id).orElse(null);
        return toDto(booking, invoice, payment);
    }

    @Transactional(readOnly = true)
    public List<BookingDto> forCustomer(Long customerId) {
        User user = authService.requireUser();
        if (user.getRole() != Role.ADMIN && !user.getId().equals(customerId)) {
            throw new ForbiddenException("You can only view your own bookings");
        }
        return bookingRepository.findByCustomer_IdOrderByCreatedAtDesc(customerId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BookingDto> partnerBookings() {
        User user = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        List<Booking> bookings = user.getRole() == Role.ADMIN
                ? bookingRepository.findAllByOrderByCreatedAtDesc()
                : bookingRepository.findByVenue_Owner_IdOrderByCreatedAtDesc(user.getId());
        return bookings.stream().map(this::toDto).toList();
    }

    @Transactional
    public BookingDto completeEvent(Long bookingId) {
        User user = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        Booking booking = bookingRepository.findDetailedById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        boolean owner = booking.getVenue().getOwner() != null && booking.getVenue().getOwner().getId().equals(user.getId());
        if (!owner && user.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You can only complete bookings for your own venue.");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("A cancelled booking cannot be completed.");
        }
        if (booking.getStatus() == BookingStatus.EVENT_COMPLETED
                || booking.getStatus() == BookingStatus.SETTLED
                || booking.getStatus() == BookingStatus.SETTLEMENT_PENDING) {
            return toDto(booking);
        }
        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new BadRequestException("Only confirmed bookings can be marked complete.");
        }
        walletService.releaseForCompletedEvent(booking);
        booking.setStatus(BookingStatus.EVENT_COMPLETED);
        return toDto(bookingRepository.save(booking));
    }

    public BookingDto toDto(Booking booking) {
        Invoice invoice = invoiceRepository.findByBooking_Id(booking.getId()).orElse(null);
        Payment payment = paymentRepository.findByBooking_Id(booking.getId()).orElse(null);
        return toDto(booking, invoice, payment);
    }

    public BookingDto toDto(Booking booking, Invoice invoice, Payment payment) {
        return BookingDto.builder()
                .id(booking.getId())
                .customerId(booking.getCustomer().getId())
                .customerName(booking.getCustomer().getName())
                .venueId(booking.getVenue().getId())
                .venueName(booking.getVenue().getName())
                .venueCity(booking.getVenue().getCity())
                .quoteId(booking.getQuote().getId())
                .eventRequirementId(booking.getEventRequirement().getId())
                .eventType(booking.getEventRequirement().getEventType())
                .guestCount(booking.getEventRequirement().getGuestCount())
                .bookingAmount(booking.getBookingAmount())
                .totalVenueValue(booking.getTotalVenueValue() == null ? booking.getBookingAmount() : booking.getTotalVenueValue())
                .amountPaid(booking.getAmountPaid())
                .balanceAmount(booking.getBalanceAmount())
                .manchCommission(booking.getManchCommission())
                .platformCommission(booking.getManchCommission())
                .commissionRate(commissionService.rate())
                .venueHeldAmount(booking.getVenueHeldAmount())
                .remainingDirectPayment(booking.getBalanceAmount())
                .paymentType(booking.getPaymentType())
                .paymentTypeLabel(paymentLabel(booking.getPaymentType()))
                .status(booking.getStatus())
                .settlementStatus(settlementStatus(booking.getStatus()))
                .bookingDate(booking.getBookingDate())
                .createdAt(booking.getCreatedAt())
                .invoiceId(invoice == null ? null : invoice.getId())
                .invoiceNumber(invoice == null ? null : invoice.getInvoiceNumber())
                .transactionReference(payment == null ? null : payment.getTransactionReference())
                .reviewed(booking.getId() != null && reviewRepository.existsByBooking_Id(booking.getId()))
                .build();
    }

    private Booking loadVisible(Long id) {
        User user = authService.requireUser();
        Booking booking = bookingRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        boolean allowed = user.getRole() == Role.ADMIN
                || booking.getCustomer().getId().equals(user.getId())
                || (booking.getVenue().getOwner() != null && booking.getVenue().getOwner().getId().equals(user.getId()));
        if (!allowed) {
            throw new ForbiddenException("You cannot view this booking");
        }
        return booking;
    }

    private String settlementStatus(BookingStatus status) {
        if (status == BookingStatus.SETTLED) {
            return "SETTLED";
        }
        if (status == BookingStatus.CANCELLED) {
            return "N/A";
        }
        return "PENDING";
    }

    private String paymentLabel(PaymentType type) {
        if (type == PaymentType.FULL_PAYMENT) {
            return "100% Full Payment";
        }
        if (type == PaymentType.BOOKING_AMOUNT) {
            return "10% Booking Amount";
        }
        return null;
    }
}
