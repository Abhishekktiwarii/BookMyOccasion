package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.Booking;
import com.bookmyoccasion.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByCustomer_IdOrderByCreatedAtDesc(Long customerId);

    List<Booking> findByVenue_IdOrderByCreatedAtDesc(Long venueId);

    List<Booking> findByVenue_Owner_IdOrderByCreatedAtDesc(Long ownerId);

    Optional<Booking> findByQuote_Id(Long quoteId);

    long countByStatus(BookingStatus status);

    long countByVenue_Owner_IdAndStatus(Long ownerId, BookingStatus status);

    @Query("select coalesce(sum(b.bookingAmount), 0) from Booking b where b.status = com.bookmyoccasion.enums.BookingStatus.CONFIRMED")
    BigDecimal sumConfirmedBookingAmount();

    @Query("select coalesce(sum(b.platformCommission), 0) from Booking b where b.status = com.bookmyoccasion.enums.BookingStatus.CONFIRMED")
    BigDecimal sumConfirmedCommission();

    @Query("select coalesce(sum(b.bookingAmount), 0) from Booking b where b.venue.owner.id = :ownerId and b.status = com.bookmyoccasion.enums.BookingStatus.CONFIRMED")
    BigDecimal sumConfirmedAmountByOwner(Long ownerId);
}
