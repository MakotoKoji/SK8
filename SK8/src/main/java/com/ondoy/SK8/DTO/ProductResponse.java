package com.ondoy.SK8.DTO;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class ProductResponse {
    private Long id;
    private String productName;
    private Long categoryId;
    private String categoryName;
    private String brand;
    private String description;
    private BigDecimal price;
    private Integer stockQuantity;
    private String imageName;
    private BigDecimal rating;
    private String tags;
}
