package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.LeadDto;
import com.bookmyoccasion.dto.RequestQuotesRequest;
import com.bookmyoccasion.dto.RequestQuotesResponse;
import com.bookmyoccasion.service.LeadService;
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
@RequestMapping("/api/leads")
public class LeadController {

    private final LeadService leadService;

    public LeadController(LeadService leadService) {
        this.leadService = leadService;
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

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<LeadDto>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(leadService.get(id)));
    }
}
