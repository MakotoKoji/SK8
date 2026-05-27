package com.ondoy.SK8.DTO;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserProfileResponse {
    private Long id;
    private String username;
    private String email;
    private String role;
    private String fullName;
    private String phone;
    private Integer age;
    private String deliveryAddress;
    private String city;
    private String province;
    private String paymentMethod;
}
