package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.AdminDashboardDto;
import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.BookingDto;
import com.bookmyoccasion.dto.LeadDto;
import com.bookmyoccasion.dto.PartnerDashboardDto;
import com.bookmyoccasion.dto.QuoteDto;
import com.bookmyoccasion.dto.UserDto;
import com.bookmyoccasion.dto.VenueDetailDto;
import com.bookmyoccasion.dto.VenueSummaryDto;
import com.bookmyoccasion.dto.VenueWriteRequest;
import com.bookmyoccasion.service.AdminService;
import com.bookmyoccasion.service.VenueService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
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

    public AdminController(AdminService adminService, VenueService venueService) {
        this.adminService = adminService;
        this.venueService = venueService;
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
        return ResponseEntity.ok(ApiResponse.ok(venueService.list(null)));
    }

    @PostMapping("/admin/venues")
    public ResponseEntity<ApiResponse<VenueDetailDto>> createVenue(@Valid @RequestBody VenueWriteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Venue created", venueService.create(request)));
    }

    @PutMapping("/admin/venues/{id}")
    public ResponseEntity<ApiResponse<VenueDetailDto>> updateVenue(@PathVariable Long id, @Valid @RequestBody VenueWriteRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Venue updated", venueService.update(id, request)));
    }

    @DeleteMapping("/admin/venues/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteVenue(@PathVariable Long id) {
        venueService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Venue deleted", null));
    }

    @GetMapping("/admin/customers")
    public ResponseEntity<ApiResponse<List<UserDto>>> customers() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.customers()));
    }

    @GetMapping("/admin/leads")
    public ResponseEntity<ApiResponse<List<LeadDto>>> leads() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.allLeads()));
    }

    @GetMapping("/admin/quotes")
    public ResponseEntity<ApiResponse<List<QuoteDto>>> quotes() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.allQuotes()));
    }

    @GetMapping("/admin/bookings")
    public ResponseEntity<ApiResponse<List<BookingDto>>> bookings() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.allBookings()));
    }
}
