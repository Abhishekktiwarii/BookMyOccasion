package com.bookmyoccasion.service;

import com.bookmyoccasion.entity.Payment;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.enums.PaymentType;

import java.math.BigDecimal;

/**
 * Payment provider port. The current MVP uses {@link PaymentSimulationService}.
 * A Razorpay/Stripe adapter can implement this interface later without changing checkout rules.
 */
public interface PaymentService {

    Payment charge(User customer, BigDecimal amount, PaymentType paymentType);
}
