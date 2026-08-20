package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.InvoiceDto;
import com.bookmyoccasion.service.InvoiceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/invoices")
public class InvoiceController {

    private final InvoiceService invoiceService;

    public InvoiceController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<InvoiceDto>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(invoiceService.get(id)));
    }

    @GetMapping("/booking/{bookingId:\\d+}")
    public ResponseEntity<ApiResponse<InvoiceDto>> forBooking(@PathVariable Long bookingId) {
        return ResponseEntity.ok(ApiResponse.ok(invoiceService.forBooking(bookingId)));
    }
}
