package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class AuthResponse {
    private String token;
    private String tokenType;
    private Instant expiresAt;
    private long expiresIn;
    private UserDto user;
}
