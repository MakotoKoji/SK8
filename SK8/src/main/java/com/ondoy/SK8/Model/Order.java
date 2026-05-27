package com.ondoy.SK8.Model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "contact_name")
    private String contactName;

    @Column(name = "phone")
    private String phone;

    @Column(name = "delivery_address", columnDefinition = "TEXT")
    private String deliveryAddress;

    @Column(name = "payment_method")
    private String paymentMethod;

    @Column(name = "notification_message", columnDefinition = "TEXT")
    private String notificationMessage;

    // Custom board snapshot. These are nullable for product-cart orders.
    private String shape;

    @Column(name = "board_size")
    private BigDecimal boardSize;

    @Column(name = "wood_color")
    private String woodColor;

    @Column(name = "wood_label")
    private String woodLabel;

    @Column(name = "truck_finish")
    private String truckFinish;

    @Column(name = "truck_label")
    private String truckLabel;

    @Column(name = "truck_size")
    private String truckSize;

    @Column(name = "wheel_size")
    private Integer wheelSize;

    @Column(name = "uploaded_image", columnDefinition = "TEXT")
    private String uploadedImage;

    @Column(name = "design_image_url", columnDefinition = "TEXT")
    private String designImageUrl;

    @Column(name = "unit_price", nullable = false)
    @Builder.Default
    private BigDecimal unitPrice = BigDecimal.ZERO;

    @Column(nullable = false)
    @Builder.Default
    private Integer quantity = 1;

    @Column(name = "total_price", nullable = false)
    @Builder.Default
    private BigDecimal totalPrice = BigDecimal.ZERO;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private OrderStatus status = OrderStatus.PENDING;

    @Column(name = "estimated_delivery_start")
    private LocalDate estimatedDeliveryStart;

    @Column(name = "estimated_delivery_end")
    private LocalDate estimatedDeliveryEnd;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
