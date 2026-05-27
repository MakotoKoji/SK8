package com.ondoy.SK8.Repo;

import com.ondoy.SK8.Model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByCategory_CategoryNameIgnoreCaseOrderByProductNameAsc(String categoryName);
    List<Product> findByProductNameContainingIgnoreCaseOrBrandContainingIgnoreCaseOrTagsContainingIgnoreCase(
            String productName,
            String brand,
            String tags
    );
}
