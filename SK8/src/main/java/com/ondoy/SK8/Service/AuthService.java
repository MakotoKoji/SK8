package com.ondoy.SK8.Service;

import com.ondoy.SK8.DTO.*;
import com.ondoy.SK8.Model.AppUser;
import com.ondoy.SK8.Repo.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthResponse register(RegisterRequest request) {
        String username = request.username().trim();
        String email = request.email().trim().toLowerCase();

        if (userRepository.existsByUsername(username)) {
            throw new IllegalArgumentException("Username is already taken. Please choose another one.");
        }
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email is already registered. Please sign in or use another email.");
        }

        AppUser user = AppUser.builder()
                .username(username)
                .email(email)
                .password(passwordEncoder.encode(request.password()))
                .role("USER")
                .build();

        userRepository.save(user);

        String token = jwtService.generateToken(user.getUsername(), user.getRole());
        return toAuthResponse(token, user);
    }

    public AuthResponse login(LoginRequest request) {
        String login = request.login().trim();
        AppUser user = userRepository.findByUsername(login)
                .orElseGet(() -> userRepository.findByEmail(login.toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("No account found for that email or username.")));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new IllegalArgumentException("Incorrect password. Please try again.");
        }

        String token = jwtService.generateToken(user.getUsername(), user.getRole());
        return toAuthResponse(token, user);
    }

    private AuthResponse toAuthResponse(String token, AppUser user) {
        return new AuthResponse(
                token,
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole(),
                user.getFullName(),
                user.getPhone(),
                user.getAge(),
                user.getDeliveryAddress(),
                user.getCity(),
                user.getProvince(),
                user.getPaymentMethod()
        );
    }
}
