package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.BookingSummaryDto;
import com.bookmyoccasion.dto.CreateQuoteRequest;
import com.bookmyoccasion.dto.QuoteDto;
import com.bookmyoccasion.service.QuoteService;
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
@RequestMapping("/api/quotes")
public class QuoteController {

    private final QuoteService quoteService;

    public QuoteController(QuoteService quoteService) {
        this.quoteService = quoteService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<QuoteDto>> create(@Valid @RequestBody CreateQuoteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Quote sent", quoteService.create(request)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<QuoteDto>>> mine() {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.myQuotes()));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<ApiResponse<List<QuoteDto>>> forCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.forCustomer(customerId)));
    }

    @GetMapping("/venue/{venueId}")
    public ResponseEntity<ApiResponse<List<QuoteDto>>> forVenue(@PathVariable Long venueId) {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.forVenue(venueId)));
    }

    @GetMapping("/requirement/{requirementId}")
    public ResponseEntity<ApiResponse<List<QuoteDto>>> forRequirement(@PathVariable Long requirementId) {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.forRequirement(requirementId)));
    }

    @GetMapping("/{id:\\d+}/booking-summary")
    public ResponseEntity<ApiResponse<BookingSummaryDto>> bookingSummary(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.bookingSummary(id)));
    }

    @PostMapping("/{id:\\d+}/select")
    public ResponseEntity<ApiResponse<QuoteDto>> select(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Quote selected", quoteService.select(id)));
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<QuoteDto>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.get(id)));
    }
}
