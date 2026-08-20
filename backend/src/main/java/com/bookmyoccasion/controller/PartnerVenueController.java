package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.PartnerVenueUpdateRequest;
import com.bookmyoccasion.dto.VenueDetailDto;
import com.bookmyoccasion.service.VenueService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/partner/venues")
public class PartnerVenueController {

    private final VenueService venueService;

    public PartnerVenueController(VenueService venueService) {
        this.venueService = venueService;
    }

    @PutMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<VenueDetailDto>> update(
            @PathVariable Long id,
            @Valid @RequestBody PartnerVenueUpdateRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Venue updated", venueService.partnerUpdate(id, request)));
    }

    @PostMapping(value = "/{id:\\d+}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<VenueDetailDto>> uploadImage(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Photo added", venueService.addOfficialImage(id, file)));
    }
}
