package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    @Query("""
            select r from Review r
            join fetch r.customer
            left join fetch r.booking b
            where r.venue.id = :venueId
              and coalesce(r.hidden, false) = false
            order by r.createdAt desc
            """)
    List<Review> findByVenue_IdOrderByCreatedAtDesc(@Param("venueId") Long venueId);

    @Query("""
            select r from Review r
            join fetch r.customer
            join fetch r.venue
            left join fetch r.booking
            order by r.createdAt desc
            """)
    List<Review> findAllDetailed();

    @Query("""
            select r from Review r
            join fetch r.customer
            join fetch r.venue
            left join fetch r.booking
            where r.id = :id
            """)
    Optional<Review> findDetailedById(@Param("id") Long id);

    boolean existsByBooking_Id(Long bookingId);

    Optional<Review> findByBooking_Id(Long bookingId);

    long countByVenue_Id(Long venueId);
}
