package com.ondoy.SK8.DTO;

import com.ondoy.SK8.Model.OrderStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class OrderResponse {
    private Long id;
    private Long userId;
    private String contactName;
    private String phone;
    private String deliveryAddress;
    private String paymentMethod;
    private String notificationMessage;

    private String shape;
    private BigDecimal boardSize;
    private String woodColor;
    private String woodLabel;
    private String truckFinish;
    private String truckLabel;
    private String truckSize;
    private Integer wheelSize;
    private String uploadedImage;
    private String designImageUrl;

    private BigDecimal unitPrice;
    private Integer quantity;
    private BigDecimal totalPrice;
    private List<OrderItemResponse> items;

    private OrderStatus status;
    private LocalDate estimatedDeliveryStart;
    private LocalDate estimatedDeliveryEnd;
    private LocalDateTime createdAt;
}
