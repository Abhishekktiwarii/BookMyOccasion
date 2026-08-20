package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.AdminCustomerDetailDto;
import com.bookmyoccasion.dto.AdminCustomerDto;
import com.bookmyoccasion.dto.AdminDashboardDto;
import com.bookmyoccasion.dto.AdminWalletOverviewDto;
import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.BookingDto;
import com.bookmyoccasion.dto.HideReviewRequest;
import com.bookmyoccasion.dto.LeadDto;
import com.bookmyoccasion.dto.PartnerDashboardDto;
import com.bookmyoccasion.dto.QuoteDto;
import com.bookmyoccasion.dto.ReviewDto;
import com.bookmyoccasion.dto.VerificationRequest;
import com.bookmyoccasion.dto.VenueDetailDto;
import com.bookmyoccasion.dto.VenueSummaryDto;
import com.bookmyoccasion.dto.VenueWriteRequest;
import com.bookmyoccasion.dto.WalletTransactionDto;
import com.bookmyoccasion.service.AdminService;
import com.bookmyoccasion.service.BookingService;
import com.bookmyoccasion.service.LeadService;
import com.bookmyoccasion.service.QuoteService;
import com.bookmyoccasion.service.ReviewService;
import com.bookmyoccasion.service.VenueService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class AdminController {

    private final AdminService adminService;
    private final VenueService venueService;
    private final ReviewService reviewService;
    private final LeadService leadService;
    private final QuoteService quoteService;
    private final BookingService bookingService;

    public AdminController(
            AdminService adminService,
            VenueService venueService,
            ReviewService reviewService,
            LeadService leadService,
            QuoteService quoteService,
            BookingService bookingService
    ) {
        this.adminService = adminService;
        this.venueService = venueService;
        this.reviewService = reviewService;
        this.leadService = leadService;
        this.quoteService = quoteService;
        this.bookingService = bookingService;
    }

    @GetMapping("/admin/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardDto>> dashboard() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.dashboard()));
    }

    @GetMapping("/partner/dashboard")
    public ResponseEntity<ApiResponse<PartnerDashboardDto>> partnerDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.partnerDashboard()));
    }

    @GetMapping("/partner/venues")
    public ResponseEntity<ApiResponse<List<VenueSummaryDto>>> partnerVenues() {
        return ResponseEntity.ok(ApiResponse.ok(venueService.partnerVenues()));
    }

    @GetMapping("/admin/venues")
    public ResponseEntity<ApiResponse<List<VenueSummaryDto>>> venues() {
        return ResponseEntity.ok(ApiResponse.ok(venueService.adminList()));
    }

    @GetMapping("/admin/venues/{id:\\d+}")
    public ResponseEntity<ApiResponse<VenueDetailDto>> venue(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(venueService.getById(id)));
    }

    @PostMapping("/admin/venues")
    public ResponseEntity<ApiResponse<VenueDetailDto>> createVenue(@Valid @RequestBody VenueWriteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Venue created", venueService.create(request)));
    }

    @PutMapping("/admin/venues/{id}")
    public ResponseEntity<ApiResponse<VenueDetailDto>> updateVenue(@PathVariable Long id, @Valid @RequestBody VenueWriteRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Venue updated", venueService.update(id, request)));
    }

    @PatchMapping({"/admin/venues/{id:\\d+}/verified", "/admin/venues/{id:\\d+}/verification"})
    public ResponseEntity<ApiResponse<VenueDetailDto>> setVerified(
            @PathVariable Long id,
            @RequestBody VerificationRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                request.isVerified() ? "Venue marked verified" : "Venue marked unverified",
                venueService.setVerified(id, request.isVerified())));
    }

    @DeleteMapping("/admin/venues/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteVenue(@PathVariable Long id) {
        venueService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Venue deleted", null));
    }

    @GetMapping("/admin/customers")
    public ResponseEntity<ApiResponse<List<AdminCustomerDto>>> customers() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.customers()));
    }

    @GetMapping("/admin/customers/{id:\\d+}")
    public ResponseEntity<ApiResponse<AdminCustomerDetailDto>> customer(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.customer(id)));
    }

    @GetMapping("/admin/leads")
    public ResponseEntity<ApiResponse<List<LeadDto>>> leads() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.allLeads()));
    }

    @GetMapping("/admin/leads/{id:\\d+}")
    public ResponseEntity<ApiResponse<LeadDto>> lead(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(leadService.get(id)));
    }

    @GetMapping("/admin/quotes")
    public ResponseEntity<ApiResponse<List<QuoteDto>>> quotes() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.allQuotes()));
    }

    @GetMapping("/admin/quotes/{id:\\d+}")
    public ResponseEntity<ApiResponse<QuoteDto>> quote(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.get(id)));
    }

    @GetMapping("/admin/bookings")
    public ResponseEntity<ApiResponse<List<BookingDto>>> bookings() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.allBookings()));
    }

    @GetMapping("/admin/bookings/{id:\\d+}")
    public ResponseEntity<ApiResponse<BookingDto>> booking(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(bookingService.get(id)));
    }

    @GetMapping("/admin/wallets")
    public ResponseEntity<ApiResponse<AdminWalletOverviewDto>> wallets() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.wallets()));
    }

    @GetMapping("/admin/transactions")
    public ResponseEntity<ApiResponse<List<WalletTransactionDto>>> transactions() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.transactions()));
    }

    @GetMapping("/admin/transactions/{id:\\d+}")
    public ResponseEntity<ApiResponse<WalletTransactionDto>> transaction(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.transaction(id)));
    }

    @GetMapping("/admin/reviews")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> reviews() {
        return ResponseEntity.ok(ApiResponse.ok(reviewService.adminAll()));
    }

    @GetMapping("/admin/reviews/{id:\\d+}")
    public ResponseEntity<ApiResponse<ReviewDto>> review(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(reviewService.adminGet(id)));
    }

    @PatchMapping("/admin/reviews/{id:\\d+}")
    public ResponseEntity<ApiResponse<ReviewDto>> hideReview(
            @PathVariable Long id,
            @RequestBody HideReviewRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                request.isHidden() ? "Review hidden" : "Review restored",
                reviewService.setHidden(id, request.isHidden())));
    }
}
