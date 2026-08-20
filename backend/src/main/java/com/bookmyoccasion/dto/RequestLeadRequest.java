package com.bookmyoccasion.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RequestLeadRequest {

    private Long customerId;

    @NotNull
    private Long eventRequirementId;

    @NotNull
    private Long preferredVenueId;
}
