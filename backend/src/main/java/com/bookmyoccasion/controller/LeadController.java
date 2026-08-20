package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.LeadDto;
import com.bookmyoccasion.dto.RequestLeadRequest;
import com.bookmyoccasion.dto.RequestQuotesRequest;
import com.bookmyoccasion.dto.RequestQuotesResponse;
import com.bookmyoccasion.service.LeadService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/leads")
public class LeadController {

    private final LeadService leadService;

    public LeadController(LeadService leadService) {
        this.leadService = leadService;
    }

    @PostMapping("/request")
    public ResponseEntity<ApiResponse<RequestQuotesResponse>> requestLead(@Valid @RequestBody RequestLeadRequest request) {
        RequestQuotesResponse response = leadService.requestLead(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(response.getConfirmationTitle(), response));
    }

    @PostMapping("/request-quotes")
    public ResponseEntity<ApiResponse<RequestQuotesResponse>> requestQuotes(@Valid @RequestBody RequestQuotesRequest request) {
        RequestQuotesResponse response = leadService.requestQuotes(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(response.getConfirmationMessage(), response));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<RequestQuotesResponse>> create(@Valid @RequestBody RequestQuotesRequest request) {
        return requestQuotes(request);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<LeadDto>>> list() {
        return ResponseEntity.ok(ApiResponse.ok(leadService.partnerLeads()));
    }

    @GetMapping("/mine")
    public ResponseEntity<ApiResponse<List<LeadDto>>> mine() {
        return ResponseEntity.ok(ApiResponse.ok(leadService.customerLeads()));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<ApiResponse<List<LeadDto>>> forCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok(leadService.forCustomer(customerId)));
    }

    @GetMapping("/venue/{venueId}")
    public ResponseEntity<ApiResponse<List<LeadDto>>> forVenue(@PathVariable Long venueId) {
        return ResponseEntity.ok(ApiResponse.ok(leadService.forVenue(venueId)));
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<LeadDto>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(leadService.get(id)));
    }

    @PatchMapping("/{id:\\d+}/view")
    public ResponseEntity<ApiResponse<LeadDto>> markViewed(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Lead marked as viewed", leadService.markViewed(id)));
    }

    @PatchMapping("/{id:\\d+}/reject")
    public ResponseEntity<ApiResponse<LeadDto>> reject(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Lead rejected", leadService.reject(id)));
    }
}
