package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.EventRequirement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EventRequirementRepository extends JpaRepository<EventRequirement, Long> {

    List<EventRequirement> findByCustomer_IdOrderByCreatedAtDesc(Long customerId);

    long countByCustomer_Id(Long customerId);
}
