package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.WalletDto;
import com.bookmyoccasion.dto.WithdrawRequest;
import com.bookmyoccasion.service.WalletService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/wallet")
public class WalletController {

    private final WalletService walletService;

    public WalletController(WalletService walletService) {
        this.walletService = walletService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<WalletDto>> mine() {
        return ResponseEntity.ok(ApiResponse.ok(walletService.snapshot()));
    }

    @GetMapping("/venue/{venueId:\\d+}")
    public ResponseEntity<ApiResponse<WalletDto>> forVenue(@PathVariable Long venueId) {
        return ResponseEntity.ok(ApiResponse.ok(walletService.forVenue(venueId)));
    }

    @PostMapping("/withdraw")
    public ResponseEntity<ApiResponse<WalletDto>> withdraw(@RequestBody(required = false) WithdrawRequest request) {
        Long venueId = request == null ? null : request.getVenueId();
        var amount = request == null ? null : request.getAmount();
        return ResponseEntity.ok(ApiResponse.ok("Withdrawal successful", walletService.withdraw(venueId, amount)));
    }
}
