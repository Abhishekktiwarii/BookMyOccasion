package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.Role;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ForgotPasswordRequest {

    @NotBlank
    private String identifier;

    private Role role;
}
