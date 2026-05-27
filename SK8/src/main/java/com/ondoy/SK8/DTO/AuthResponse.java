package com.ondoy.SK8.DTO;

public record AuthResponse(
    String token,
    Long id,
    String username,
    String email,
    String role,
    String fullName,
    String phone,
    Integer age,
    String deliveryAddress,
    String city,
    String province,
    String paymentMethod
) {}
