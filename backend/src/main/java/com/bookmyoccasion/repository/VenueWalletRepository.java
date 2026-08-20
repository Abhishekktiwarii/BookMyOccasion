package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.VenueWallet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface VenueWalletRepository extends JpaRepository<VenueWallet, Long> {

    Optional<VenueWallet> findByVenue_Id(Long venueId);

    @Query("select w from VenueWallet w join fetch w.venue v left join fetch v.owner where v.owner.id = :ownerId")
    List<VenueWallet> findByVenue_Owner_Id(@Param("ownerId") Long ownerId);

    @Query("select coalesce(sum(w.heldBalance), 0) from VenueWallet w")
    BigDecimal sumHeldBalance();

    @Query("select coalesce(sum(w.availableBalance), 0) from VenueWallet w")
    BigDecimal sumAvailableBalance();

    @Query("select coalesce(sum(w.totalWithdrawn), 0) from VenueWallet w")
    BigDecimal sumTotalWithdrawn();

    @Query("select w from VenueWallet w join fetch w.venue v left join fetch v.owner")
    List<VenueWallet> findAllWithVenue();

    long countByHeldBalanceGreaterThan(BigDecimal amount);
}
