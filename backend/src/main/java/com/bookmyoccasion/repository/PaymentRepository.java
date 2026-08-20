package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByBooking_Id(Long bookingId);

    List<Payment> findByCustomer_IdOrderByCreatedAtDesc(Long customerId);
}
