package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.AvailabilityResponse;
import com.bookmyoccasion.dto.BookingDto;
import com.bookmyoccasion.dto.CreateBookingRequest;
import com.bookmyoccasion.service.BookingService;
import com.bookmyoccasion.service.CheckoutService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;
    private final CheckoutService checkoutService;

    public BookingController(BookingService bookingService, CheckoutService checkoutService) {
        this.bookingService = bookingService;
        this.checkoutService = checkoutService;
    }

    @GetMapping("/availability")
    public ResponseEntity<ApiResponse<AvailabilityResponse>> availability(
            @RequestParam Long venueId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate eventDate
    ) {
        AvailabilityResponse response = checkoutService.availability(venueId, eventDate);
        String message = response.isAvailable() ? "Venue available" : response.getMessage();
        return ResponseEntity.ok(ApiResponse.ok(message, response));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BookingDto>> create(@Valid @RequestBody CreateBookingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Booking confirmed", bookingService.acceptQuote(request)));
    }

    @PostMapping("/{id:\\d+}/complete")
    public ResponseEntity<ApiResponse<BookingDto>> complete(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Event marked completed", bookingService.completeEvent(id)));
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<BookingDto>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(bookingService.get(id)));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<ApiResponse<List<BookingDto>>> forCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok(bookingService.forCustomer(customerId)));
    }

    @GetMapping("/partner")
    public ResponseEntity<ApiResponse<List<BookingDto>>> partner() {
        return ResponseEntity.ok(ApiResponse.ok(bookingService.partnerBookings()));
    }
}
