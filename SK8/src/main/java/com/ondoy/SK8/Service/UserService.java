package com.ondoy.SK8.Service;

import com.ondoy.SK8.DTO.UserProfileRequest;
import com.ondoy.SK8.DTO.UserProfileResponse;
import com.ondoy.SK8.Model.AppUser;
import com.ondoy.SK8.Repo.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public UserProfileResponse getProfile(Long id) {
        return toResponse(findUser(id));
    }

    @Transactional
    public UserProfileResponse updateProfile(Long id, UserProfileRequest request) {
        AppUser user = findUser(id);

        user.setFullName(request.getFullName());
        user.setPhone(request.getPhone());
        user.setAge(request.getAge());
        user.setDeliveryAddress(request.getDeliveryAddress());
        user.setCity(request.getCity());
        user.setProvince(request.getProvince());
        user.setPaymentMethod(request.getPaymentMethod());

        return toResponse(userRepository.save(user));
    }

    private AppUser findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + id));
    }

    private UserProfileResponse toResponse(AppUser user) {
        return UserProfileResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .age(user.getAge())
                .deliveryAddress(user.getDeliveryAddress())
                .city(user.getCity())
                .province(user.getProvince())
                .paymentMethod(user.getPaymentMethod())
                .build();
    }
}
