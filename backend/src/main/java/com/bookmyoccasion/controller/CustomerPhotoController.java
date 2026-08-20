package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.CustomerPhotoDto;
import com.bookmyoccasion.service.CustomerPhotoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
public class CustomerPhotoController {

    private final CustomerPhotoService customerPhotoService;

    public CustomerPhotoController(CustomerPhotoService customerPhotoService) {
        this.customerPhotoService = customerPhotoService;
    }

    @GetMapping("/api/venues/{venueId:\\d+}/photos")
    public ResponseEntity<ApiResponse<List<CustomerPhotoDto>>> forVenue(@PathVariable Long venueId) {
        return ResponseEntity.ok(ApiResponse.ok(customerPhotoService.forVenue(venueId)));
    }

    @PostMapping(value = "/api/customer-photos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<CustomerPhotoDto>> upload(
            @RequestParam Long bookingId,
            @RequestParam(required = false) String caption,
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Photo uploaded", customerPhotoService.upload(bookingId, caption, file)));
    }
}
