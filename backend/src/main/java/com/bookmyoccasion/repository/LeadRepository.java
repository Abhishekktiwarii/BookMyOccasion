package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.Lead;
import com.bookmyoccasion.enums.LeadStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface LeadRepository extends JpaRepository<Lead, Long> {

    boolean existsByRequirement_IdAndVenue_Id(Long requirementId, Long venueId);

    List<Lead> findAllByOrderByCreatedAtDesc();

    List<Lead> findByRequirement_IdOrderByCreatedAtDesc(Long requirementId);

    List<Lead> findByVenue_IdOrderByCreatedAtDesc(Long venueId);

    List<Lead> findByVenue_Owner_IdOrderByCreatedAtDesc(Long ownerId);

    Optional<Lead> findByIdAndVenue_Owner_Id(Long id, Long ownerId);

    long countByVenue_Owner_Id(Long ownerId);

    long countByVenue_Owner_IdAndStatus(Long ownerId, LeadStatus status);

    long countByStatusIn(List<LeadStatus> statuses);

    @Query("""
            select l from Lead l
            join fetch l.requirement r
            join fetch r.customer
            join fetch l.venue v
            left join fetch v.owner
            where l.id = :id
            """)
    Optional<Lead> findDetailedById(@Param("id") Long id);
}
