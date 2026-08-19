package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.Quote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface QuoteRepository extends JpaRepository<Quote, Long> {

    Optional<Quote> findByLead_Id(Long leadId);

    List<Quote> findByCustomer_IdOrderByCreatedAtDesc(Long customerId);

    List<Quote> findByVenue_IdOrderByCreatedAtDesc(Long venueId);

    List<Quote> findByVenue_Owner_IdOrderByCreatedAtDesc(Long ownerId);

    List<Quote> findByLead_Requirement_IdOrderByTotalAmountAsc(Long requirementId);

    long countByVenue_Owner_Id(Long ownerId);
}
