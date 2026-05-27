package com.ondoy.SK8.DTO;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
    @NotBlank(message = "Email or username is required.") String login,
    @NotBlank(message = "Password is required.") String password
) {}
