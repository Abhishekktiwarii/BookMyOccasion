package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.BookingDto;
import com.bookmyoccasion.dto.CreateBookingRequest;
import com.bookmyoccasion.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BookingDto>> create(@Valid @RequestBody CreateBookingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Booking confirmed", bookingService.acceptQuote(request)));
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
