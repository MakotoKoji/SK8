package com.ondoy.SK8.DTO;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class OrderItemRequest {
    private Long productId;
    private String productName;
    private String categoryName;
    private String imageName;
    private Integer quantity;
    private BigDecimal unitPrice;
}
