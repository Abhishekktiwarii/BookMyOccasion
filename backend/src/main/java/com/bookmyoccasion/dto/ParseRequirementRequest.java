package com.bookmyoccasion.dto;

import lombok.Getter;
import lombok.Setter;

import jakarta.validation.constraints.NotBlank;

@Getter
@Setter
public class ParseRequirementRequest {

    @NotBlank
    private String text;
}
