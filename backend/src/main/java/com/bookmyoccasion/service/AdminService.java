package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.AdminDashboardDto;
import com.bookmyoccasion.dto.BookingDto;
import com.bookmyoccasion.dto.LeadDto;
import com.bookmyoccasion.dto.PartnerDashboardDto;
import com.bookmyoccasion.dto.QuoteDto;
import com.bookmyoccasion.dto.UserDto;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.enums.BookingStatus;
import com.bookmyoccasion.enums.LeadStatus;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.mapper.EntityMapper;
import com.bookmyoccasion.repository.BookingRepository;
import com.bookmyoccasion.repository.LeadRepository;
import com.bookmyoccasion.repository.QuoteRepository;
import com.bookmyoccasion.repository.UserRepository;
import com.bookmyoccasion.repository.VenueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final VenueRepository venueRepository;
    private final UserRepository userRepository;
    private final LeadRepository leadRepository;
    private final QuoteRepository quoteRepository;
    private final BookingRepository bookingRepository;
    private final LeadService leadService;
    private final QuoteService quoteService;
    private final BookingService bookingService;
    private final EntityMapper mapper;
    private final AuthService authService;

    public AdminService(
            VenueRepository venueRepository,
            UserRepository userRepository,
            LeadRepository leadRepository,
            QuoteRepository quoteRepository,
            BookingRepository bookingRepository,
            LeadService leadService,
            QuoteService quoteService,
            BookingService bookingService,
            EntityMapper mapper,
            AuthService authService
    ) {
        this.venueRepository = venueRepository;
        this.userRepository = userRepository;
        this.leadRepository = leadRepository;
        this.quoteRepository = quoteRepository;
        this.bookingRepository = bookingRepository;
        this.leadService = leadService;
        this.quoteService = quoteService;
        this.bookingService = bookingService;
        this.mapper = mapper;
        this.authService = authService;
    }

    @Transactional(readOnly = true)
    public AdminDashboardDto dashboard() {
        authService.requireRole(Role.ADMIN);
        return AdminDashboardDto.builder()
                .totalVenues(venueRepository.count())
                .totalCustomers(userRepository.countByRole(Role.CUSTOMER))
                .totalPartners(userRepository.countByRole(Role.VENUE_PARTNER))
                .activeLeads(leadRepository.countByStatusIn(List.of(LeadStatus.NEW, LeadStatus.VIEWED, LeadStatus.QUOTE_SENT)))
                .totalQuotes(quoteRepository.count())
                .totalBookings(bookingRepository.countByStatus(BookingStatus.CONFIRMED))
                .totalGmv(bookingRepository.sumConfirmedBookingAmount())
                .platformRevenue(bookingRepository.sumConfirmedCommission())
                .build();
    }

    @Transactional(readOnly = true)
    public PartnerDashboardDto partnerDashboard() {
        User partner = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        Long ownerId = partner.getId();
        var venues = venueRepository.findByOwner_IdOrderByCreatedAtDesc(ownerId);
        String venueName = venues.stream()
                .max(java.util.Comparator.comparing(com.bookmyoccasion.entity.Venue::getRating,
                        java.util.Comparator.nullsLast(java.util.Comparator.naturalOrder())))
                .map(com.bookmyoccasion.entity.Venue::getName)
                .orElse("No venue yet");
        if (venues.size() > 1) {
            venueName = venueName + " + " + (venues.size() - 1) + " more";
        }
        long newLeads = leadRepository.countByVenue_Owner_IdAndStatus(ownerId, LeadStatus.NEW);
        long viewed = leadRepository.countByVenue_Owner_IdAndStatus(ownerId, LeadStatus.VIEWED);
        List<LeadDto> recent = leadService.partnerLeads().stream().limit(5).toList();
        return PartnerDashboardDto.builder()
                .totalLeads(leadRepository.countByVenue_Owner_Id(ownerId))
                .pendingLeads(newLeads + viewed)
                .newLeads(newLeads)
                .activeLeads(newLeads + viewed)
                .quotesSent(quoteRepository.countByVenue_Owner_Id(ownerId))
                .bookings(bookingRepository.countByVenue_Owner_IdAndStatus(ownerId, BookingStatus.CONFIRMED))
                .estimatedRevenue(bookingRepository.sumConfirmedAmountByOwner(ownerId))
                .venueName(venueName)
                .venueCount(venues.size())
                .recentLeads(recent)
                .build();
    }

    @Transactional(readOnly = true)
    public List<UserDto> customers() {
        authService.requireRole(Role.ADMIN);
        return userRepository.findByRoleOrderByCreatedAtDesc(Role.CUSTOMER).stream().map(mapper::toUserDto).toList();
    }

    @Transactional(readOnly = true)
    public List<LeadDto> allLeads() {
        authService.requireRole(Role.ADMIN);
        return leadService.partnerLeads();
    }

    @Transactional(readOnly = true)
    public List<QuoteDto> allQuotes() {
        authService.requireRole(Role.ADMIN);
        return quoteRepository.findAll().stream().map(quoteService::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<BookingDto> allBookings() {
        authService.requireRole(Role.ADMIN);
        return bookingService.partnerBookings();
    }
}
