package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.AdminDashboardDto;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.enums.BookingStatus;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.enums.WalletTransactionType;
import com.bookmyoccasion.mapper.EntityMapper;
import com.bookmyoccasion.repository.BookingRepository;
import com.bookmyoccasion.repository.EventRequirementRepository;
import com.bookmyoccasion.repository.LeadRepository;
import com.bookmyoccasion.repository.QuoteRepository;
import com.bookmyoccasion.repository.UserRepository;
import com.bookmyoccasion.repository.VenueRepository;
import com.bookmyoccasion.repository.VenueWalletRepository;
import com.bookmyoccasion.repository.WalletTransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock private VenueRepository venueRepository;
    @Mock private UserRepository userRepository;
    @Mock private LeadRepository leadRepository;
    @Mock private QuoteRepository quoteRepository;
    @Mock private BookingRepository bookingRepository;
    @Mock private EventRequirementRepository requirementRepository;
    @Mock private VenueWalletRepository venueWalletRepository;
    @Mock private WalletTransactionRepository walletTransactionRepository;
    @Mock private LeadService leadService;
    @Mock private QuoteService quoteService;
    @Mock private BookingService bookingService;
    @Mock private WalletService walletService;
    @Mock private EntityMapper mapper;
    @Mock private AuthService authService;

    private AdminService adminService;

    @BeforeEach
    void setUp() {
        adminService = new AdminService(
                venueRepository,
                userRepository,
                leadRepository,
                quoteRepository,
                bookingRepository,
                requirementRepository,
                venueWalletRepository,
                walletTransactionRepository,
                leadService,
                quoteService,
                bookingService,
                walletService,
                mapper,
                authService
        );
        User admin = new User();
        admin.setRole(Role.ADMIN);
        when(authService.requireRole(any(Role[].class))).thenReturn(admin);
    }

    @Test
    void dashboardAggregatesGmvCommissionAndWalletBalances() {
        when(venueRepository.count()).thenReturn(2L);
        when(userRepository.countByRole(Role.CUSTOMER)).thenReturn(3L);
        when(userRepository.countByRole(Role.VENUE_PARTNER)).thenReturn(2L);
        when(quoteRepository.count()).thenReturn(4L);
        when(leadRepository.count()).thenReturn(8L);
        when(leadRepository.countByStatusIn(anyList())).thenReturn(5L);
        when(bookingRepository.countByStatusIn(anyList())).thenReturn(2L);
        when(bookingRepository.sumVenueValueByStatusIn(anyList())).thenReturn(new BigDecimal("1200000.00"));
        when(bookingRepository.sumCommissionByStatusIn(anyList())).thenReturn(new BigDecimal("96000.00"));
        when(bookingRepository.sumAmountPaidByStatusIn(anyList())).thenReturn(new BigDecimal("660000.00"));
        when(venueWalletRepository.sumHeldBalance()).thenReturn(new BigDecimal("564000.00"));
        when(venueWalletRepository.sumAvailableBalance()).thenReturn(new BigDecimal("0.00"));
        when(venueWalletRepository.sumTotalWithdrawn()).thenReturn(new BigDecimal("0.00"));
        when(walletTransactionRepository.sumByType(WalletTransactionType.RELEASE)).thenReturn(new BigDecimal("0.00"));
        when(bookingRepository.bookingsByCity(anyList())).thenReturn(List.of());
        when(bookingRepository.bookingsByVenue(anyList())).thenReturn(List.of());
        when(bookingRepository.averageVenueValueByStatusIn(anyList())).thenReturn(new BigDecimal("600000.00"));
        when(quoteRepository.averageAmount()).thenReturn(new BigDecimal("500000.00"));
        when(bookingRepository.monthlyTotals(anyList())).thenReturn(List.of());
        when(bookingRepository.countByStatus(any(BookingStatus.class))).thenReturn(0L);

        AdminDashboardDto dashboard = adminService.dashboard();

        assertEquals(3L, dashboard.getCustomers());
        assertEquals(2L, dashboard.getVenues());
        assertEquals(5L, dashboard.getActiveLeads());
        assertEquals(4L, dashboard.getQuotes());
        assertEquals(2L, dashboard.getBookings());
        assertEquals(new BigDecimal("1200000.00"), dashboard.getGmv());
        assertEquals(new BigDecimal("96000.00"), dashboard.getManchRevenue());
        assertEquals(new BigDecimal("660000.00"), dashboard.getCustomerPayments());
        assertEquals(new BigDecimal("564000.00"), dashboard.getHeldBalance());
        assertEquals(new BigDecimal("0.00"), dashboard.getReleasedBalance());
        assertEquals(new BigDecimal("0.00"), dashboard.getWithdrawals());
        assertEquals(new BigDecimal("50.0"), dashboard.getInsights().getLeadToQuotePercent());
        assertEquals(new BigDecimal("50.0"), dashboard.getInsights().getQuoteToBookingPercent());
        assertTrue(dashboard.getInsights().isEnoughData());
    }

    @Test
    void dashboardShowsEmptyInsightMessageWhenThereIsNoMarketplaceActivity() {
        when(venueRepository.count()).thenReturn(0L);
        when(userRepository.countByRole(any())).thenReturn(0L);
        when(quoteRepository.count()).thenReturn(0L);
        when(leadRepository.count()).thenReturn(0L);
        when(leadRepository.countByStatusIn(anyList())).thenReturn(0L);
        when(bookingRepository.countByStatusIn(anyList())).thenReturn(0L);
        when(bookingRepository.sumVenueValueByStatusIn(anyList())).thenReturn(BigDecimal.ZERO);
        when(bookingRepository.sumCommissionByStatusIn(anyList())).thenReturn(BigDecimal.ZERO);
        when(bookingRepository.sumAmountPaidByStatusIn(anyList())).thenReturn(BigDecimal.ZERO);
        when(venueWalletRepository.sumHeldBalance()).thenReturn(BigDecimal.ZERO);
        when(venueWalletRepository.sumAvailableBalance()).thenReturn(BigDecimal.ZERO);
        when(venueWalletRepository.sumTotalWithdrawn()).thenReturn(BigDecimal.ZERO);
        when(walletTransactionRepository.sumByType(WalletTransactionType.RELEASE)).thenReturn(BigDecimal.ZERO);
        when(bookingRepository.bookingsByCity(anyList())).thenReturn(List.of());
        when(bookingRepository.bookingsByVenue(anyList())).thenReturn(List.of());
        when(bookingRepository.monthlyTotals(anyList())).thenReturn(List.of());
        when(bookingRepository.countByStatus(any(BookingStatus.class))).thenReturn(0L);

        AdminDashboardDto dashboard = adminService.dashboard();

        assertEquals("Not enough data yet.", dashboard.getInsights().getMessage());
        assertEquals(false, dashboard.getInsights().isEnoughData());
    }
}
