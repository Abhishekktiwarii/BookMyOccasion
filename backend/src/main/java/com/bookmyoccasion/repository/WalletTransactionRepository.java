package com.bookmyoccasion.repository;

import com.bookmyoccasion.entity.WalletTransaction;
import com.bookmyoccasion.enums.WalletTransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface WalletTransactionRepository extends JpaRepository<WalletTransaction, Long> {

    List<WalletTransaction> findByVenue_IdOrderByCreatedAtDesc(Long venueId);

    @Query("""
            select t from WalletTransaction t
            join fetch t.venue v
            left join fetch t.booking
            where v.owner.id = :ownerId
            order by t.createdAt desc
            """)
    List<WalletTransaction> findByVenue_Owner_IdOrderByCreatedAtDesc(@Param("ownerId") Long ownerId);

    List<WalletTransaction> findByBooking_IdOrderByCreatedAtDesc(Long bookingId);

    @Query("select coalesce(sum(t.amount), 0) from WalletTransaction t where t.transactionType = :type")
    BigDecimal sumByType(@Param("type") WalletTransactionType type);

    @Query("""
            select t from WalletTransaction t
            join fetch t.venue v
            left join fetch t.booking
            order by t.createdAt desc
            """)
    List<WalletTransaction> findAllDetailed();

    @Query("""
            select t from WalletTransaction t
            join fetch t.venue v
            left join fetch t.booking
            where t.id = :id
            """)
    java.util.Optional<WalletTransaction> findDetailedById(@Param("id") Long id);
}
