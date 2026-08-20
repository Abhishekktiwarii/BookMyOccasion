package com.bookmyoccasion.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AdminStatusCountDto {
    private String status;
    private long count;
}
