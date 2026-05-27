package com.ondoy.SK8.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
    @NotBlank(message = "Username is required.")
    @Size(min = 3, max = 30, message = "Username must be 3 to 30 characters.")
    @Pattern(regexp = "^[A-Za-z0-9_]+$", message = "Username can only use letters, numbers, and underscores.")
    String username,

    @NotBlank(message = "Email is required.")
    @Email(message = "Enter a valid email address.")
    String email,

    @NotBlank(message = "Password is required.")
    @Size(min = 8, max = 64, message = "Password must be 8 to 64 characters.")
    @Pattern(
        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*?_.-])\\S+$",
        message = "Password must include uppercase, lowercase, number, and one symbol: ! @ # $ % ^ & * ? _ . -"
    )
    String password
) {}
