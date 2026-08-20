package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.enums.VenueType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SignupRequest {

    @NotNull
    private Role role;

    private String fullName;
    private String ownerName;
    private String venueName;

    @NotBlank
    private String phone;

    @NotBlank
    private String email;

    @NotBlank
    private String password;

    @NotBlank
    private String confirmPassword;

    private String city;
    private VenueType venueType;
}
