package com.ondoy.SK8.DTO;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CategoryResponse {
    private Long id;
    private String categoryName;
    private String description;
}
