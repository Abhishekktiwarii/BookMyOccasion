package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class RequestQuotesResponse {
    private Long requirementId;
    private int leadCount;
    private String confirmationMessage;
    private List<LeadDto> leads;
}
