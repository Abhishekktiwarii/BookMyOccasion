package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.PaymentType;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProcessPaymentRequest {

    @NotNull
    private Long quoteId;

    @NotNull
    private PaymentType paymentType;
}
