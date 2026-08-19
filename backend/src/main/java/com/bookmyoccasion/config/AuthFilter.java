package com.bookmyoccasion.config;

import com.bookmyoccasion.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class AuthFilter extends OncePerRequestFilter {

    public static final String USER_HEADER = "X-User-Id";

    private final UserRepository userRepository;

    public AuthFilter(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        try {
            String rawId = request.getHeader(USER_HEADER);
            if (rawId != null && !rawId.isBlank()) {
                try {
                    Long userId = Long.parseLong(rawId.trim());
                    userRepository.findById(userId).ifPresent(CurrentUserHolder::set);
                } catch (NumberFormatException ignored) {
                    // Invalid header is treated as anonymous.
                }
            }
            filterChain.doFilter(request, response);
        } finally {
            CurrentUserHolder.clear();
        }
    }
}
