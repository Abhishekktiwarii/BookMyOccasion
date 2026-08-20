package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.CustomerPhotoDto;
import com.bookmyoccasion.entity.Booking;
import com.bookmyoccasion.entity.CustomerPhoto;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.BadRequestException;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.mapper.EntityMapper;
import com.bookmyoccasion.repository.BookingRepository;
import com.bookmyoccasion.repository.CustomerPhotoRepository;
import com.bookmyoccasion.repository.VenueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
public class CustomerPhotoService {

    public static final int MAX_PHOTOS_PER_BOOKING = 8;

    private final CustomerPhotoRepository photoRepository;
    private final BookingRepository bookingRepository;
    private final VenueRepository venueRepository;
    private final ImageStorageService imageStorageService;
    private final AuthService authService;
    private final EntityMapper mapper;

    public CustomerPhotoService(
            CustomerPhotoRepository photoRepository,
            BookingRepository bookingRepository,
            VenueRepository venueRepository,
            ImageStorageService imageStorageService,
            AuthService authService,
            EntityMapper mapper
    ) {
        this.photoRepository = photoRepository;
        this.bookingRepository = bookingRepository;
        this.venueRepository = venueRepository;
        this.imageStorageService = imageStorageService;
        this.authService = authService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<CustomerPhotoDto> forVenue(Long venueId) {
        if (!venueRepository.existsById(venueId)) {
            throw new ResourceNotFoundException("Venue not found");
        }
        return photoRepository.findByVenue_IdOrderByCreatedAtDesc(venueId).stream()
                .map(mapper::toCustomerPhotoDto)
                .toList();
    }

    @Transactional
    public CustomerPhotoDto upload(Long bookingId, String caption, MultipartFile file) {
        User customer = authService.requireRole(Role.CUSTOMER);
        Booking booking = bookingRepository.findDetailedById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        long existing = photoRepository.countByBooking_Id(booking.getId());
        String reason = ReviewRules.photoBlockReason(booking, customer.getId(), existing >= MAX_PHOTOS_PER_BOOKING);
        if (reason != null) {
            if (reason.contains("your own")) {
                throw new ForbiddenException(reason);
            }
            throw new BadRequestException(reason);
        }
        String url = imageStorageService.store(file, "customers");
        CustomerPhoto photo = new CustomerPhoto();
        photo.setBooking(booking);
        photo.setVenue(booking.getVenue());
        photo.setCustomer(booking.getCustomer());
        photo.setImageUrl(url);
        photo.setCaption(caption == null || caption.isBlank() ? null : caption.trim());
        CustomerPhoto saved = photoRepository.save(photo);
        saved.getCustomer().getName();
        saved.getBooking().getBookingDate();
        return mapper.toCustomerPhotoDto(saved);
    }
}
