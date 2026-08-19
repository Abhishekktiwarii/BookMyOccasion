package com.bookmyoccasion.controller;

import com.bookmyoccasion.dto.ApiResponse;
import com.bookmyoccasion.dto.DemoLoginRequest;
import com.bookmyoccasion.dto.UserDto;
import com.bookmyoccasion.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/demo-login")
    public ResponseEntity<ApiResponse<UserDto>> demoLogin(@Valid @RequestBody DemoLoginRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Signed in", authService.demoLogin(request)));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserDto>> me() {
        return ResponseEntity.ok(ApiResponse.ok(authService.currentUser()));
    }
}
