package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.WalletDto;
import com.bookmyoccasion.dto.WalletTransactionDto;
import com.bookmyoccasion.entity.Booking;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.entity.VenueWallet;
import com.bookmyoccasion.entity.WalletTransaction;
import com.bookmyoccasion.enums.BookingStatus;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.enums.WalletTransactionStatus;
import com.bookmyoccasion.enums.WalletTransactionType;
import com.bookmyoccasion.exception.BadRequestException;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.repository.VenueRepository;
import com.bookmyoccasion.repository.VenueWalletRepository;
import com.bookmyoccasion.repository.WalletTransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class WalletService {

    private static final DateTimeFormatter DAY = DateTimeFormatter.BASIC_ISO_DATE;

    private final VenueWalletRepository walletRepository;
    private final WalletTransactionRepository transactionRepository;
    private final VenueRepository venueRepository;
    private final AuthService authService;

    public WalletService(
            VenueWalletRepository walletRepository,
            WalletTransactionRepository transactionRepository,
            VenueRepository venueRepository,
            AuthService authService
    ) {
        this.walletRepository = walletRepository;
        this.transactionRepository = transactionRepository;
        this.venueRepository = venueRepository;
        this.authService = authService;
    }

    @Transactional
    public VenueWallet getOrCreate(Venue venue) {
        return walletRepository.findByVenue_Id(venue.getId()).orElseGet(() -> {
            VenueWallet wallet = new VenueWallet();
            wallet.setVenue(venue);
            wallet.setAvailableBalance(BigDecimal.ZERO);
            wallet.setHeldBalance(BigDecimal.ZERO);
            wallet.setTotalWithdrawn(BigDecimal.ZERO);
            return walletRepository.save(wallet);
        });
    }

    @Transactional
    public void holdForBooking(Booking booking, BigDecimal heldAmount, BigDecimal commission) {
        VenueWallet wallet = getOrCreate(booking.getVenue());
        wallet.setHeldBalance(wallet.getHeldBalance().add(heldAmount));
        walletRepository.save(wallet);
        post(booking.getVenue(), booking, heldAmount, WalletTransactionType.BOOKING_HOLD,
                "Venue balance held by Manch", null);
        post(booking.getVenue(), booking, commission.negate(), WalletTransactionType.COMMISSION_DEDUCTION,
                "Manch commission", null);
    }

    @Transactional
    public void releaseForCompletedEvent(Booking booking) {
        if (booking.getVenueHeldAmount() == null || booking.getVenueHeldAmount().compareTo(BigDecimal.ZERO) <= 0) {
            return;
        }
        VenueWallet wallet = getOrCreate(booking.getVenue());
        BigDecimal held = booking.getVenueHeldAmount();
        if (wallet.getHeldBalance().compareTo(held) < 0) {
            held = wallet.getHeldBalance();
        }
        wallet.setHeldBalance(wallet.getHeldBalance().subtract(held));
        wallet.setAvailableBalance(wallet.getAvailableBalance().add(held));
        walletRepository.save(wallet);
        post(booking.getVenue(), booking, held, WalletTransactionType.RELEASE, "Booking settlement", null);
    }

    @Transactional
    public WalletDto withdraw(Long venueId, BigDecimal requestedAmount) {
        User partner = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        List<VenueWallet> wallets = targetWallets(partner, venueId);
        BigDecimal available = wallets.stream().map(VenueWallet::getAvailableBalance).reduce(BigDecimal.ZERO, BigDecimal::add);
        if (available.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("No available balance to withdraw.");
        }
        BigDecimal remaining = requestedAmount == null ? available : requestedAmount;
        if (remaining.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Withdrawal amount must be greater than zero.");
        }
        if (remaining.compareTo(available) > 0) {
            throw new BadRequestException("Withdrawal exceeds available balance.");
        }
        for (VenueWallet wallet : wallets) {
            if (remaining.compareTo(BigDecimal.ZERO) <= 0) {
                break;
            }
            BigDecimal take = wallet.getAvailableBalance().min(remaining);
            if (take.compareTo(BigDecimal.ZERO) <= 0) {
                continue;
            }
            wallet.setAvailableBalance(wallet.getAvailableBalance().subtract(take));
            wallet.setTotalWithdrawn(wallet.getTotalWithdrawn().add(take));
            walletRepository.save(wallet);
            WalletTransaction txn = post(wallet.getVenue(), null, take.negate(), WalletTransactionType.WITHDRAWAL,
                    "Withdraw to bank", null);
            txn.setReference(withdrawalReference(txn.getId()));
            transactionRepository.save(txn);
            remaining = remaining.subtract(take);
        }
        return snapshot();
    }

    @Transactional(readOnly = true)
    public WalletDto snapshot() {
        User user = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        List<VenueWallet> wallets = user.getRole() == Role.ADMIN
                ? walletRepository.findAll()
                : walletRepository.findByVenue_Owner_Id(user.getId());
        BigDecimal available = BigDecimal.ZERO;
        BigDecimal held = BigDecimal.ZERO;
        BigDecimal withdrawn = BigDecimal.ZERO;
        List<WalletDto.VenueSlice> slices = new ArrayList<>();
        for (VenueWallet wallet : wallets) {
            available = available.add(wallet.getAvailableBalance());
            held = held.add(wallet.getHeldBalance());
            withdrawn = withdrawn.add(wallet.getTotalWithdrawn());
            slices.add(WalletDto.VenueSlice.builder()
                    .venueId(wallet.getVenue().getId())
                    .venueName(wallet.getVenue().getName())
                    .availableBalance(wallet.getAvailableBalance())
                    .heldBalance(wallet.getHeldBalance())
                    .totalWithdrawn(wallet.getTotalWithdrawn())
                    .build());
        }
        List<WalletTransaction> txns = user.getRole() == Role.ADMIN
                ? transactionRepository.findAll()
                : transactionRepository.findByVenue_Owner_IdOrderByCreatedAtDesc(user.getId());
        List<WalletTransactionDto> recent = txns.stream().limit(20).map(this::toDto).toList();
        return WalletDto.builder()
                .availableBalance(available)
                .heldBalance(held)
                .totalWithdrawn(withdrawn)
                .totalEarned(available.add(held).add(withdrawn))
                .venues(slices)
                .recentTransactions(recent)
                .build();
    }

    @Transactional(readOnly = true)
    public WalletDto forVenue(Long venueId) {
        User user = authService.requireRole(Role.VENUE_PARTNER, Role.ADMIN);
        Venue venue = venueRepository.findWithOwnerById(venueId)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
        boolean owner = venue.getOwner() != null && venue.getOwner().getId().equals(user.getId());
        if (!owner && user.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You can only view your own venue wallet.");
        }
        VenueWallet wallet = walletRepository.findByVenue_Id(venueId).orElseGet(() -> {
            VenueWallet empty = new VenueWallet();
            empty.setVenue(venue);
            empty.setAvailableBalance(BigDecimal.ZERO);
            empty.setHeldBalance(BigDecimal.ZERO);
            empty.setTotalWithdrawn(BigDecimal.ZERO);
            return empty;
        });
        List<WalletTransactionDto> recent = transactionRepository.findByVenue_IdOrderByCreatedAtDesc(venueId)
                .stream().limit(20).map(this::toDto).toList();
        return WalletDto.builder()
                .availableBalance(wallet.getAvailableBalance())
                .heldBalance(wallet.getHeldBalance())
                .totalWithdrawn(wallet.getTotalWithdrawn())
                .totalEarned(wallet.getAvailableBalance().add(wallet.getHeldBalance()).add(wallet.getTotalWithdrawn()))
                .venues(List.of(WalletDto.VenueSlice.builder()
                        .venueId(venue.getId())
                        .venueName(venue.getName())
                        .availableBalance(wallet.getAvailableBalance())
                        .heldBalance(wallet.getHeldBalance())
                        .totalWithdrawn(wallet.getTotalWithdrawn())
                        .build()))
                .recentTransactions(recent)
                .build();
    }

    public WalletTransactionDto toDto(WalletTransaction txn) {
        return WalletTransactionDto.builder()
                .id(txn.getId())
                .venueId(txn.getVenue().getId())
                .venueName(txn.getVenue().getName())
                .bookingId(txn.getBooking() == null ? null : txn.getBooking().getId())
                .amount(txn.getAmount())
                .transactionType(txn.getTransactionType())
                .status(txn.getStatus())
                .description(txn.getDescription())
                .reference(txn.getReference())
                .createdAt(txn.getCreatedAt())
                .build();
    }

    private List<VenueWallet> targetWallets(User partner, Long venueId) {
        if (venueId != null) {
            Venue venue = venueRepository.findWithOwnerById(venueId)
                    .orElseThrow(() -> new ResourceNotFoundException("Venue not found"));
            boolean owner = venue.getOwner() != null && venue.getOwner().getId().equals(partner.getId());
            if (!owner && partner.getRole() != Role.ADMIN) {
                throw new ForbiddenException("You can only withdraw from your own venue wallet.");
            }
            return List.of(getOrCreate(venue));
        }
        List<VenueWallet> wallets = partner.getRole() == Role.ADMIN
                ? walletRepository.findAll()
                : walletRepository.findByVenue_Owner_Id(partner.getId());
        if (wallets.isEmpty()) {
            throw new BadRequestException("No available balance to withdraw.");
        }
        return wallets;
    }

    private WalletTransaction post(
            Venue venue,
            Booking booking,
            BigDecimal amount,
            WalletTransactionType type,
            String description,
            String reference
    ) {
        WalletTransaction txn = new WalletTransaction();
        txn.setVenue(venue);
        txn.setBooking(booking);
        txn.setAmount(amount);
        txn.setTransactionType(type);
        txn.setStatus(WalletTransactionStatus.POSTED);
        txn.setDescription(description);
        txn.setReference(reference);
        return transactionRepository.save(txn);
    }

    private String withdrawalReference(Long id) {
        return "MANCH-WD-" + LocalDate.now().format(DAY) + "-" + String.format("%04d", id == null ? 0 : id);
    }
}
