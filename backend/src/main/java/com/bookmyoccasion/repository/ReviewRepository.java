package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByVenue_IdOrderByCreatedAtDesc(Long venueId);
}
