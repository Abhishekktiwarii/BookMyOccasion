package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.CustomerPhoto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CustomerPhotoRepository extends JpaRepository<CustomerPhoto, Long> {

    @Query("""
            select p from CustomerPhoto p
            join fetch p.customer
            join fetch p.booking b
            join fetch p.venue
            left join fetch b.eventRequirement
            where p.venue.id = :venueId
            order by p.createdAt desc
            """)
    List<CustomerPhoto> findByVenue_IdOrderByCreatedAtDesc(@Param("venueId") Long venueId);

    long countByBooking_Id(Long bookingId);
}
