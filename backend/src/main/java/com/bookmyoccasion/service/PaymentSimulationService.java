package com.bookmyoccasion.service;

import com.bookmyoccasion.entity.Payment;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.enums.PaymentStatus;
import com.bookmyoccasion.enums.PaymentType;
import com.bookmyoccasion.repository.PaymentRepository;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Primary
@Service
public class PaymentSimulationService implements PaymentService {

    private static final DateTimeFormatter DAY = DateTimeFormatter.BASIC_ISO_DATE;

    private final PaymentRepository paymentRepository;

    public PaymentSimulationService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    @Override
    @Transactional
    public Payment charge(User customer, BigDecimal amount, PaymentType paymentType) {
        Payment payment = new Payment();
        payment.setCustomer(customer);
        payment.setAmount(amount);
        payment.setPaymentType(paymentType);
        payment.setStatus(PaymentStatus.INITIATED);
        payment.setProvider("SIMULATION");
        payment = paymentRepository.save(payment);

        payment.setStatus(PaymentStatus.PROCESSING);
        payment = paymentRepository.save(payment);

        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setTransactionReference(reference(payment.getId()));
        return paymentRepository.save(payment);
    }

    public static String reference(Long id) {
        return "MANCH-TXN-" + LocalDate.now().format(DAY) + "-" + String.format("%05d", id == null ? 0 : id);
    }
}
