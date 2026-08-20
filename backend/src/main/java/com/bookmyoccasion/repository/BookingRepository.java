package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.Booking;
import com.bookmyoccasion.enums.BookingStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findAllByOrderByCreatedAtDesc();

    List<Booking> findByCustomer_IdOrderByCreatedAtDesc(Long customerId);

    List<Booking> findByVenue_IdOrderByCreatedAtDesc(Long venueId);

    List<Booking> findByVenue_Owner_IdOrderByCreatedAtDesc(Long ownerId);

    List<Booking> findByCustomer_IdAndVenue_IdOrderByCreatedAtDesc(Long customerId, Long venueId);

    Optional<Booking> findByQuote_Id(Long quoteId);

    boolean existsByQuote_Id(Long quoteId);

    boolean existsByVenue_IdAndBookingDateAndStatusIn(Long venueId, LocalDate bookingDate, Collection<BookingStatus> statuses);

    boolean existsByEventRequirement_IdAndStatusIn(Long requirementId, Collection<BookingStatus> statuses);

    long countByStatus(BookingStatus status);

    long countByStatusIn(Collection<BookingStatus> statuses);

    long countByVenue_Owner_IdAndStatus(Long ownerId, BookingStatus status);

    long countByVenue_Owner_IdAndStatusIn(Long ownerId, Collection<BookingStatus> statuses);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Booking b where b.venue.id = :venueId and b.bookingDate = :date and b.status in :statuses")
    List<Booking> findOccupyingForUpdate(
            @Param("venueId") Long venueId,
            @Param("date") LocalDate date,
            @Param("statuses") Collection<BookingStatus> statuses
    );

    @Query("select coalesce(sum(b.bookingAmount), 0) from Booking b where b.status in :statuses")
    BigDecimal sumBookingAmountByStatusIn(@Param("statuses") Collection<BookingStatus> statuses);

    @Query("select coalesce(sum(b.manchCommission), 0) from Booking b where b.status in :statuses")
    BigDecimal sumCommissionByStatusIn(@Param("statuses") Collection<BookingStatus> statuses);

    @Query("select coalesce(sum(b.amountPaid), 0) from Booking b where b.status in :statuses")
    BigDecimal sumAmountPaidByStatusIn(@Param("statuses") Collection<BookingStatus> statuses);

    @Query("select coalesce(sum(b.bookingAmount), 0) from Booking b where b.venue.owner.id = :ownerId and b.status in :statuses")
    BigDecimal sumBookingAmountByOwnerAndStatusIn(@Param("ownerId") Long ownerId, @Param("statuses") Collection<BookingStatus> statuses);

    @Query("select coalesce(sum(coalesce(b.totalVenueValue, b.bookingAmount)), 0) from Booking b where b.status in :statuses")
    BigDecimal sumVenueValueByStatusIn(@Param("statuses") Collection<BookingStatus> statuses);

    @Query("select coalesce(avg(coalesce(b.totalVenueValue, b.bookingAmount)), 0) from Booking b where b.status in :statuses")
    BigDecimal averageVenueValueByStatusIn(@Param("statuses") Collection<BookingStatus> statuses);

    long countByCustomer_IdAndStatusIn(Long customerId, Collection<BookingStatus> statuses);

    @Query("select coalesce(sum(coalesce(b.totalVenueValue, b.bookingAmount)), 0) from Booking b where b.customer.id = :customerId and b.status in :statuses")
    BigDecimal sumVenueValueByCustomerAndStatusIn(
            @Param("customerId") Long customerId,
            @Param("statuses") Collection<BookingStatus> statuses
    );

    @Query("""
            select year(b.createdAt) as year, month(b.createdAt) as month,
                   count(b) as bookings,
                   coalesce(sum(coalesce(b.totalVenueValue, b.bookingAmount)), 0) as gmv,
                   coalesce(sum(b.manchCommission), 0) as revenue
            from Booking b
            where b.status in :statuses
            group by year(b.createdAt), month(b.createdAt)
            order by year(b.createdAt), month(b.createdAt)
            """)
    List<MonthlyBookingAggregate> monthlyTotals(@Param("statuses") Collection<BookingStatus> statuses);

    @Query("""
            select v.city as label, count(b) as total
            from Booking b join b.venue v
            where b.status in :statuses
            group by v.city
            order by count(b) desc
            """)
    List<NamedCount> bookingsByCity(@Param("statuses") Collection<BookingStatus> statuses);

    @Query("""
            select v.name as label, count(b) as total
            from Booking b join b.venue v
            where b.status in :statuses
            group by v.id, v.name
            order by count(b) desc
            """)
    List<NamedCount> bookingsByVenue(@Param("statuses") Collection<BookingStatus> statuses);

    @Query("""
            select b from Booking b
            join fetch b.customer
            join fetch b.venue v
            join fetch b.quote
            join fetch b.eventRequirement
            left join fetch v.owner
            where b.id = :id
            """)
    Optional<Booking> findDetailedById(@Param("id") Long id);

    interface MonthlyBookingAggregate {
        Integer getYear();
        Integer getMonth();
        Long getBookings();
        BigDecimal getGmv();
        BigDecimal getRevenue();
    }

    interface NamedCount {
        String getLabel();
        Long getTotal();
    }
}
