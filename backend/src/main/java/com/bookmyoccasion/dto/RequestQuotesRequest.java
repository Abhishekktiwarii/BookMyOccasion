package com.bookmyoccasion.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class RequestQuotesRequest {

    @NotNull
    private Long requirementId;

    private List<Long> venueIds;
}
