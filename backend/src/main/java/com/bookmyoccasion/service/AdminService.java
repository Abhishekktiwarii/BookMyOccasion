package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.AdminCustomerDetailDto;
import com.bookmyoccasion.dto.AdminCustomerDto;
import com.bookmyoccasion.dto.AdminDashboardDto;
import com.bookmyoccasion.dto.AdminInsightsDto;
import com.bookmyoccasion.dto.AdminMonthPointDto;
import com.bookmyoccasion.dto.AdminStatusCountDto;
import com.bookmyoccasion.dto.AdminWalletOverviewDto;
import com.bookmyoccasion.dto.BookingDto;
import com.bookmyoccasion.dto.LeadDto;
import com.bookmyoccasion.dto.PartnerDashboardDto;
import com.bookmyoccasion.dto.QuoteDto;
import com.bookmyoccasion.dto.VenueWalletRowDto;
import com.bookmyoccasion.dto.WalletTransactionDto;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.enums.BookingStatus;
import com.bookmyoccasion.enums.LeadStatus;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.enums.WalletTransactionType;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.mapper.EntityMapper;
import com.bookmyoccasion.repository.BookingRepository;
import com.bookmyoccasion.repository.EventRequirementRepository;
import com.bookmyoccasion.repository.LeadRepository;
import com.bookmyoccasion.repository.QuoteRepository;
import com.bookmyoccasion.repository.UserRepository;
import com.bookmyoccasion.repository.VenueRepository;
import com.bookmyoccasion.repository.VenueWalletRepository;
import com.bookmyoccasion.repository.WalletTransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;

@Service
public class AdminService {

    private final VenueRepository venueRepository;
    private final UserRepository userRepository;
    private final LeadRepository leadRepository;
    private final QuoteRepository quoteRepository;
    private final BookingRepository bookingRepository;
    private final EventRequirementRepository requirementRepository;
    private final VenueWalletRepository venueWalletRepository;
    private final WalletTransactionRepository walletTransactionRepository;
    private final LeadService leadService;
    private final QuoteService quoteService;
    private final BookingService bookingService;
    private final WalletService walletService;
    private final EntityMapper mapper;
    private final AuthService authService;

    public AdminService(
            VenueRepository venueRepository,
            UserRepository userRepository,
            LeadRepository leadRepository,
            QuoteRepository quoteRepository,
            BookingRepository bookingRepository,
            EventRequirementRepository requirementRepository,
            VenueWalletRepository venueWalletRepository,
            WalletTransactionRepository walletTransactionRepository,
            LeadService leadService,
            QuoteService quoteService,
            BookingService bookingService,
            WalletService walletService,
            EntityMapper mapper,
            AuthService authService
    ) {
        this.venueRepository = venueRepository;
        this.userRepository = userRepository;
        this.leadRepository = leadRepository;
        this.quoteRepository = quoteRepository;
        this.bookingRepository = bookingRepository;
        this.requirementRepository = requirementRepository;
        this.venueWalletRepository = venueWalletRepository;
        this.walletTransactionRepository = walletTransactionRepository;
        this.leadService = leadService;
        this.quoteService = quoteService;
        this.bookingService = bookingService;
        this.walletService = walletService;
        this.mapper = mapper;
        this.authService = authService;
    }

    @Transactional(readOnly = true)
    public AdminDashboardDto dashboard() {
        authService.requireRole(Role.ADMIN);
        var countable = BookingStatus.countable();
        long venues = venueRepository.count();
        long customers = userRepository.countByRole(Role.CUSTOMER);
        long quotes = quoteRepository.count();
        long bookings = bookingRepository.countByStatusIn(countable);
        long leads = leadRepository.count();
        BigDecimal gmv = nz(bookingRepository.sumVenueValueByStatusIn(countable));
        BigDecimal revenue = nz(bookingRepository.sumCommissionByStatusIn(countable));
        BigDecimal payments = nz(bookingRepository.sumAmountPaidByStatusIn(countable));
        BigDecimal held = nz(venueWalletRepository.sumHeldBalance());
        BigDecimal available = nz(venueWalletRepository.sumAvailableBalance());
        BigDecimal withdrawn = nz(venueWalletRepository.sumTotalWithdrawn());
        BigDecimal released = nz(walletTransactionRepository.sumByType(WalletTransactionType.RELEASE));
        return AdminDashboardDto.builder()
                .totalVenues(venues)
                .venues(venues)
                .totalCustomers(customers)
                .customers(customers)
                .totalPartners(userRepository.countByRole(Role.VENUE_PARTNER))
                .activeLeads(leadRepository.countByStatusIn(List.of(LeadStatus.NEW, LeadStatus.VIEWED, LeadStatus.QUOTE_SENT)))
                .totalQuotes(quotes)
                .quotes(quotes)
                .totalBookings(bookings)
                .bookings(bookings)
                .totalGmv(gmv)
                .gmv(gmv)
                .platformRevenue(revenue)
                .manchRevenue(revenue)
                .customerPayments(payments)
                .heldBalance(held)
                .releasedBalance(released)
                .availableBalance(available)
                .withdrawals(withdrawn)
                .insights(insights(leads, quotes, bookings, countable))
                .monthly(monthly(countable))
                .bookingStatusCounts(statusCounts())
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
        var wallet = walletService.snapshot();
        return PartnerDashboardDto.builder()
                .totalLeads(leadRepository.countByVenue_Owner_Id(ownerId))
                .pendingLeads(newLeads + viewed)
                .newLeads(newLeads)
                .activeLeads(newLeads + viewed)
                .quotesSent(quoteRepository.countByVenue_Owner_Id(ownerId))
                .bookings(bookingRepository.countByVenue_Owner_IdAndStatusIn(ownerId, BookingStatus.countable()))
                .estimatedRevenue(bookingRepository.sumBookingAmountByOwnerAndStatusIn(ownerId, BookingStatus.countable()))
                .venueName(venueName)
                .venueCount(venues.size())
                .recentLeads(recent)
                .availableBalance(wallet.getAvailableBalance())
                .heldBalance(wallet.getHeldBalance())
                .totalEarned(wallet.getTotalEarned())
                .build();
    }

    @Transactional(readOnly = true)
    public List<AdminCustomerDto> customers() {
        authService.requireRole(Role.ADMIN);
        var countable = BookingStatus.countable();
        return userRepository.findByRoleOrderByCreatedAtDesc(Role.CUSTOMER).stream()
                .map(user -> toCustomerRow(user, countable))
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminCustomerDetailDto customer(Long id) {
        authService.requireRole(Role.ADMIN);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        if (user.getRole() != Role.CUSTOMER) {
            throw new ResourceNotFoundException("Customer not found");
        }
        return AdminCustomerDetailDto.builder()
                .customer(toCustomerRow(user, BookingStatus.countable()))
                .requirements(requirementRepository.findByCustomer_IdOrderByCreatedAtDesc(id).stream()
                        .map(mapper::toRequirementDto)
                        .toList())
                .quotes(quoteRepository.findByCustomer_IdOrderByCreatedAtDesc(id).stream()
                        .map(quoteService::toDto)
                        .toList())
                .bookings(bookingRepository.findByCustomer_IdOrderByCreatedAtDesc(id).stream()
                        .map(bookingService::toDto)
                        .toList())
                .build();
    }

    @Transactional(readOnly = true)
    public List<LeadDto> allLeads() {
        authService.requireRole(Role.ADMIN);
        return leadService.partnerLeads();
    }

    @Transactional(readOnly = true)
    public List<QuoteDto> allQuotes() {
        authService.requireRole(Role.ADMIN);
        return quoteRepository.findAllByOrderByCreatedAtDesc().stream().map(quoteService::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<BookingDto> allBookings() {
        authService.requireRole(Role.ADMIN);
        return bookingService.partnerBookings();
    }

    @Transactional(readOnly = true)
    public AdminWalletOverviewDto wallets() {
        authService.requireRole(Role.ADMIN);
        List<VenueWalletRowDto> rows = venueWalletRepository.findAllWithVenue().stream()
                .map(wallet -> VenueWalletRowDto.builder()
                        .venueId(wallet.getVenue().getId())
                        .venueName(wallet.getVenue().getName())
                        .city(wallet.getVenue().getCity())
                        .heldBalance(nz(wallet.getHeldBalance()))
                        .availableBalance(nz(wallet.getAvailableBalance()))
                        .totalWithdrawn(nz(wallet.getTotalWithdrawn()))
                        .build())
                .toList();
        return AdminWalletOverviewDto.builder()
                .heldBalance(nz(venueWalletRepository.sumHeldBalance()))
                .availableBalance(nz(venueWalletRepository.sumAvailableBalance()))
                .releasedBalance(nz(walletTransactionRepository.sumByType(WalletTransactionType.RELEASE)))
                .withdrawals(nz(venueWalletRepository.sumTotalWithdrawn()))
                .pendingSettlements(venueWalletRepository.countByHeldBalanceGreaterThan(BigDecimal.ZERO))
                .venues(rows)
                .build();
    }

    @Transactional(readOnly = true)
    public List<WalletTransactionDto> transactions() {
        authService.requireRole(Role.ADMIN);
        return walletTransactionRepository.findAllDetailed().stream()
                .map(walletService::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public WalletTransactionDto transaction(Long id) {
        authService.requireRole(Role.ADMIN);
        return walletTransactionRepository.findDetailedById(id)
                .map(walletService::toDto)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
    }

    private AdminCustomerDto toCustomerRow(User user, List<BookingStatus> countable) {
        return AdminCustomerDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .requirementCount(requirementRepository.countByCustomer_Id(user.getId()))
                .quoteCount(quoteRepository.countByCustomer_Id(user.getId()))
                .bookingCount(bookingRepository.countByCustomer_IdAndStatusIn(user.getId(), countable))
                .totalBookingValue(nz(bookingRepository.sumVenueValueByCustomerAndStatusIn(user.getId(), countable)))
                .build();
    }

    private AdminInsightsDto insights(long leads, long quotes, long bookings, List<BookingStatus> countable) {
        boolean enough = leads > 0 && quotes > 0;
        var cities = bookingRepository.bookingsByCity(countable);
        var venues = bookingRepository.bookingsByVenue(countable);
        return AdminInsightsDto.builder()
                .mostActiveCity(cities.isEmpty() ? null : cities.getFirst().getLabel())
                .mostBookedVenue(venues.isEmpty() ? null : venues.getFirst().getLabel())
                .averageBookingValue(bookings == 0 ? null : money(bookingRepository.averageVenueValueByStatusIn(countable)))
                .averageQuoteValue(quotes == 0 ? null : money(quoteRepository.averageAmount()))
                .leadToQuotePercent(percent(quotes, leads))
                .quoteToBookingPercent(percent(bookings, quotes))
                .enoughData(enough)
                .message(enough ? null : "Not enough data yet.")
                .build();
    }

    private List<AdminMonthPointDto> monthly(List<BookingStatus> countable) {
        return bookingRepository.monthlyTotals(countable).stream()
                .map(row -> AdminMonthPointDto.builder()
                        .year(row.getYear() == null ? 0 : row.getYear())
                        .month(row.getMonth() == null ? 0 : row.getMonth())
                        .label(monthLabel(row.getYear(), row.getMonth()))
                        .bookings(row.getBookings() == null ? 0 : row.getBookings())
                        .gmv(nz(row.getGmv()))
                        .revenue(nz(row.getRevenue()))
                        .build())
                .toList();
    }

    private List<AdminStatusCountDto> statusCounts() {
        return Arrays.stream(BookingStatus.values())
                .map(status -> AdminStatusCountDto.builder()
                        .status(status.name())
                        .count(bookingRepository.countByStatus(status))
                        .build())
                .toList();
    }

    private String monthLabel(Integer year, Integer month) {
        if (year == null || month == null || month < 1 || month > 12) {
            return "";
        }
        return Month.of(month).getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + year;
    }

    private BigDecimal percent(long numerator, long denominator) {
        if (denominator <= 0) {
            return null;
        }
        return BigDecimal.valueOf(numerator)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(denominator), 1, RoundingMode.HALF_UP);
    }

    private BigDecimal money(BigDecimal value) {
        return nz(value).setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal nz(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }
}
