package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.Quote;
import com.bookmyoccasion.enums.QuoteStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface QuoteRepository extends JpaRepository<Quote, Long> {

    Optional<Quote> findByLead_Id(Long leadId);

    boolean existsByLead_Requirement_IdAndStatus(Long requirementId, QuoteStatus status);

    List<Quote> findByLead_Requirement_IdAndStatus(Long requirementId, QuoteStatus status);

    @Query("""
            select q from Quote q
            join fetch q.lead l
            join fetch l.requirement r
            join fetch r.customer
            join fetch q.venue v
            join fetch q.customer
            left join fetch v.owner
            where q.id = :id
            """)
    Optional<Quote> findDetailedById(@Param("id") Long id);

    List<Quote> findAllByOrderByCreatedAtDesc();

    List<Quote> findByCustomer_IdOrderByCreatedAtDesc(Long customerId);

    List<Quote> findByVenue_IdOrderByCreatedAtDesc(Long venueId);

    List<Quote> findByVenue_Owner_IdOrderByCreatedAtDesc(Long ownerId);

    List<Quote> findByLead_Requirement_IdOrderByTotalAmountAsc(Long requirementId);

    List<Quote> findByCustomer_IdAndVenue_IdAndStatusOrderByCreatedAtDesc(Long customerId, Long venueId, QuoteStatus status);

    long countByVenue_Owner_Id(Long ownerId);

    long countByCustomer_Id(Long customerId);

    @Query("select coalesce(avg(q.totalAmount), 0) from Quote q")
    java.math.BigDecimal averageAmount();
}
