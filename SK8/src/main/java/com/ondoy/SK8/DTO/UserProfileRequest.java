package com.ondoy.SK8.DTO;

import lombok.Data;

@Data
public class UserProfileRequest {
    private String fullName;
    private String phone;
    private Integer age;
    private String deliveryAddress;
    private String city;
    private String province;
    private String paymentMethod;
}
