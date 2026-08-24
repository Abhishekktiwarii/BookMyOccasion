package com.bookmyoccasion.service;

import com.bookmyoccasion.config.CurrentUserHolder;
import com.bookmyoccasion.dto.AuthResponse;
import com.bookmyoccasion.dto.ForgotPasswordRequest;
import com.bookmyoccasion.dto.LoginRequest;
import com.bookmyoccasion.dto.SignupRequest;
import com.bookmyoccasion.dto.UpdateProfileRequest;
import com.bookmyoccasion.dto.UserDto;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.entity.Venue;
import com.bookmyoccasion.entity.VenueImage;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.BadRequestException;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.UnauthorizedException;
import com.bookmyoccasion.mapper.EntityMapper;
import com.bookmyoccasion.repository.UserRepository;
import com.bookmyoccasion.repository.VenueRepository;
import com.bookmyoccasion.security.JwtService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Pattern;

@Service
public class AuthService {

    private static final Pattern EMAIL = Pattern.compile("^[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}$", Pattern.CASE_INSENSITIVE);
    private static final Pattern PHONE = Pattern.compile("^[6-9]\\d{9}$");
    private static final Pattern LOGIN_CODE = Pattern.compile("^(ADM|VP)-(\\d+)$", Pattern.CASE_INSENSITIVE);
    private static final String PLACEHOLDER_IMAGE =
            "https://images.unsplash.com/photo-1519167758481-83f29da8c12f?auto=format&fit=crop&w=1400&q=80";

    private final UserRepository userRepository;
    private final VenueRepository venueRepository;
    private final EntityMapper mapper;
    private final JwtService jwtService;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    public AuthService(
            UserRepository userRepository,
            VenueRepository venueRepository,
            EntityMapper mapper,
            JwtService jwtService,
            org.springframework.security.crypto.password.PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.venueRepository = venueRepository;
        this.mapper = mapper;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = resolveUser(request.getIdentifier())
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials. Please try again."));
        if (user.getPasswordHash() == null || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid credentials. Please try again.");
        }
        if (user.getRole() != request.getRole()) {
            throw new ForbiddenException("This account cannot sign in as " + displayRole(request.getRole()) + ".");
        }
        return toAuthResponse(user);
    }

    @Transactional
    public AuthResponse signup(SignupRequest request) {
        if (request.getRole() == Role.ADMIN) {
            throw new ForbiddenException("Admin accounts cannot be created publicly.");
        }
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Passwords do not match.");
        }
        validatePassword(request.getPassword());
        String email = normalizeEmail(request.getEmail());
        String phone = normalizePhone(request.getPhone());
        if (!EMAIL.matcher(email).matches()) {
            throw new BadRequestException("Please enter a valid email address.");
        }
        if (!PHONE.matcher(phone).matches()) {
            throw new BadRequestException("Please enter a valid 10-digit Indian mobile number.");
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BadRequestException("An account with this email already exists.");
        }
        if (userRepository.existsByPhone(phone)) {
            throw new BadRequestException("An account with this phone number already exists.");
        }

        User user = new User();
        user.setEmail(email);
        user.setPhone(phone);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());

        if (request.getRole() == Role.CUSTOMER) {
            String name = safe(request.getFullName());
            if (name.isBlank()) {
                throw new BadRequestException("Full name is required.");
            }
            user.setName(name);
            return toAuthResponse(userRepository.save(user));
        }

        if (request.getRole() == Role.VENUE_PARTNER) {
            String ownerName = safe(request.getOwnerName());
            String venueName = safe(request.getVenueName());
            String city = safe(request.getCity());
            if (ownerName.isBlank()) {
                throw new BadRequestException("Owner name is required.");
            }
            if (venueName.isBlank()) {
                throw new BadRequestException("Venue name is required.");
            }
            if (city.isBlank()) {
                throw new BadRequestException("City is required.");
            }
            if (request.getVenueType() == null) {
                throw new BadRequestException("Venue type is required.");
            }
            user.setName(ownerName);
            User saved = userRepository.save(user);
            createPartnerVenue(saved, venueName, city, request.getVenueType());
            return toAuthResponse(saved);
        }

        throw new BadRequestException("Unsupported account type.");
    }

    @Transactional(readOnly = true)
    public void forgotPassword(ForgotPasswordRequest request) {
        resolveUser(request.getIdentifier()).ifPresent(user -> {
            if (request.getRole() != null && user.getRole() != request.getRole()) {
                return;
            }
            // Reset delivery is intentionally not implemented until transactional email is configured.
        });
    }

    @Transactional(readOnly = true)
    public UserDto currentUser() {
        return mapper.toUserDto(requireUser());
    }

    @Transactional
    public UserDto updateProfile(UpdateProfileRequest request) {
        User user = userRepository.findById(requireUser().getId())
                .orElseThrow(() -> new UnauthorizedException("Please login to continue."));
        String name = safe(request.getName());
        String email = normalizeEmail(request.getEmail());
        String phone = normalizePhone(request.getPhone());
        if (name.length() < 2) {
            throw new BadRequestException("Please enter your full name.");
        }
        if (!EMAIL.matcher(email).matches()) {
            throw new BadRequestException("Please enter a valid email address.");
        }
        if (!PHONE.matcher(phone).matches()) {
            throw new BadRequestException("Please enter a valid 10-digit Indian mobile number.");
        }
        if (userRepository.findByEmailIgnoreCase(email).filter(other -> !other.getId().equals(user.getId())).isPresent()) {
            throw new BadRequestException("An account with this email already exists.");
        }
        if (userRepository.findByPhone(phone).filter(other -> !other.getId().equals(user.getId())).isPresent()) {
            throw new BadRequestException("An account with this phone number already exists.");
        }
        user.setName(name);
        user.setEmail(email);
        user.setPhone(phone);
        return mapper.toUserDto(userRepository.save(user));
    }

    public User requireUser() {
        User user = CurrentUserHolder.get();
        if (user == null) {
            throw new UnauthorizedException("Please login to continue.");
        }
        return user;
    }

    public User requireRole(Role... roles) {
        User user = requireUser();
        boolean allowed = Arrays.stream(roles).anyMatch(role -> role == user.getRole());
        if (!allowed) {
            throw new ForbiddenException("This action is not available for the current role.");
        }
        return user;
    }

    private AuthResponse toAuthResponse(User user) {
        return AuthResponse.builder()
                .token(jwtService.generateToken(user))
                .tokenType("Bearer")
                .expiresAt(jwtService.expiresAt())
                .expiresIn(jwtService.expirationMs())
                .user(mapper.toUserDto(user))
                .build();
    }

    private Optional<User> resolveUser(String rawIdentifier) {
        String identifier = safe(rawIdentifier);
        if (identifier.isBlank()) {
            return Optional.empty();
        }
        var code = LOGIN_CODE.matcher(identifier);
        if (code.matches()) {
            long id = Long.parseLong(code.group(2));
            Role expected = "ADM".equalsIgnoreCase(code.group(1)) ? Role.ADMIN : Role.VENUE_PARTNER;
            return userRepository.findById(id).filter(user -> user.getRole() == expected);
        }
        if (EMAIL.matcher(identifier).matches()) {
            return userRepository.findByEmailIgnoreCase(identifier);
        }
        String phone = normalizePhone(identifier);
        if (PHONE.matcher(phone).matches()) {
            return userRepository.findByPhone(phone);
        }
        return userRepository.findByEmailIgnoreCase(identifier)
                .or(() -> userRepository.findByPhone(phone));
    }

    private void createPartnerVenue(User owner, String venueName, String city, com.bookmyoccasion.enums.VenueType venueType) {
        Venue venue = new Venue();
        venue.setOwner(owner);
        venue.setName(venueName);
        venue.setDescription("A newly listed venue on Manch. Complete your listing from the partner dashboard to reach high-intent guests.");
        venue.setCity(city);
        venue.setArea(city);
        venue.setAddress(city);
        venue.setMinCapacity(80);
        venue.setMaxCapacity(400);
        venue.setMinPrice(BigDecimal.valueOf(150000));
        venue.setMaxPrice(BigDecimal.valueOf(600000));
        venue.setRating(BigDecimal.ZERO);
        venue.setReviewCount(0);
        venue.setVenueType(venueType);
        venue.setVerified(false);
        venue.setPackagesNotes("Listing in progress.");
        VenueImage image = new VenueImage();
        image.setVenue(venue);
        image.setImageUrl(PLACEHOLDER_IMAGE);
        image.setPrimary(true);
        venue.getImages().add(image);
        venueRepository.save(venue);
    }

    private void validatePassword(String password) {
        if (password.length() < 8) {
            throw new BadRequestException("Password must be at least 8 characters.");
        }
        if (!password.matches(".*[A-Za-z].*") || !password.matches(".*\\d.*")) {
            throw new BadRequestException("Password must include letters and numbers.");
        }
    }

    private String displayRole(Role role) {
        return switch (role) {
            case CUSTOMER -> "Customer";
            case VENUE_PARTNER -> "Venue Partner";
            case ADMIN -> "Admin";
        };
    }

    private String normalizeEmail(String email) {
        return safe(email).toLowerCase(Locale.ROOT);
    }

    private String normalizePhone(String phone) {
        String digits = safe(phone).replaceAll("\\D", "");
        if (digits.startsWith("91") && digits.length() == 12) {
            digits = digits.substring(2);
        }
        return digits;
    }

    private String safe(String value) {
        return value == null ? "" : value.trim();
    }
}
