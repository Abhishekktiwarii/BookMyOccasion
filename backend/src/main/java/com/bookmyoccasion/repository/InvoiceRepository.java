package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    Optional<Invoice> findByBooking_Id(Long bookingId);

    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);

    @Query("""
            select i from Invoice i
            join fetch i.booking b
            join fetch i.customer
            join fetch i.venue
            join fetch b.eventRequirement
            join fetch b.quote
            where i.id = :id
            """)
    Optional<Invoice> findDetailedById(@Param("id") Long id);

    @Query("""
            select i from Invoice i
            join fetch i.booking b
            join fetch i.customer
            join fetch i.venue
            join fetch b.eventRequirement
            join fetch b.quote
            where b.id = :bookingId
            """)
    Optional<Invoice> findDetailedByBookingId(@Param("bookingId") Long bookingId);
}
