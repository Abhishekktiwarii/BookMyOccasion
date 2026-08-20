package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.Venue;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface VenueRepository extends JpaRepository<Venue, Long> {

    @Query("select v from Venue v left join fetch v.owner where v.id = :id")
    Optional<Venue> findWithOwnerById(@Param("id") Long id);

    List<Venue> findByCityIgnoreCaseOrderByRatingDesc(String city);

    Optional<Venue> findByNameIgnoreCase(String name);

    List<Venue> findByOwner_IdOrderByCreatedAtDesc(Long ownerId);

    List<Venue> findTop8ByVerifiedTrueOrderByRatingDesc();

    @Query("select v from Venue v left join fetch v.owner order by v.name asc")
    List<Venue> findAllWithOwner();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select v from Venue v where v.id = :id")
    Optional<Venue> findByIdForUpdate(@Param("id") Long id);
}
