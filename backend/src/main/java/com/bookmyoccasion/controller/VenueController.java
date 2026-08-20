package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.VenueDetailDto;
import com.bookmyoccasion.dto.VenueSummaryDto;
import com.bookmyoccasion.service.VenueService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/venues")
public class VenueController {

    private final VenueService venueService;

    public VenueController(VenueService venueService) {
        this.venueService = venueService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<VenueSummaryDto>>> list(@RequestParam(required = false) String city) {
        return ResponseEntity.ok(ApiResponse.ok(venueService.list(city)));
    }

    @GetMapping("/featured")
    public ResponseEntity<ApiResponse<List<VenueSummaryDto>>> featured() {
        return ResponseEntity.ok(ApiResponse.ok(venueService.featured()));
    }

    @GetMapping("/cities")
    public ResponseEntity<ApiResponse<List<String>>> cities() {
        return ResponseEntity.ok(ApiResponse.ok(venueService.cities()));
    }

    @GetMapping("/compare")
    public ResponseEntity<ApiResponse<List<VenueSummaryDto>>> compare(@RequestParam List<Long> ids) {
        return ResponseEntity.ok(ApiResponse.ok(venueService.compare(ids)));
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<VenueDetailDto>> get(
            @PathVariable Long id,
            @RequestParam(required = false) Long requirementId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(venueService.getById(id, requirementId)));
    }
}
