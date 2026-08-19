package com.bookmyoccasion.service;

import com.bookmyoccasion.config.CurrentUserHolder;
import com.bookmyoccasion.dto.DemoLoginRequest;
import com.bookmyoccasion.dto.UserDto;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.BadRequestException;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.exception.UnauthorizedException;
import com.bookmyoccasion.mapper.EntityMapper;
import com.bookmyoccasion.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final EntityMapper mapper;

    public AuthService(UserRepository userRepository, EntityMapper mapper) {
        this.userRepository = userRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public UserDto demoLogin(DemoLoginRequest request) {
        User user;
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                    .orElseThrow(() -> new ResourceNotFoundException("No demo user found for that email"));
        } else if (request.getRole() != null) {
            user = userRepository.findFirstByRole(request.getRole())
                    .orElseThrow(() -> new ResourceNotFoundException("No demo user found for role " + request.getRole()));
        } else {
            throw new BadRequestException("Provide a role or email to switch users");
        }
        return mapper.toUserDto(user);
    }

    @Transactional(readOnly = true)
    public UserDto currentUser() {
        return mapper.toUserDto(requireUser());
    }

    public User requireUser() {
        User user = CurrentUserHolder.get();
        if (user == null) {
            throw new UnauthorizedException("Please select a demo user from the header to continue");
        }
        return user;
    }

    public User requireRole(Role... roles) {
        User user = requireUser();
        boolean allowed = Arrays.stream(roles).anyMatch(role -> role == user.getRole());
        if (!allowed) {
            throw new ForbiddenException("This action is not available for the current role");
        }
        return user;
    }
}
