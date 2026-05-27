package com.ondoy.SK8.Service;

import com.ondoy.SK8.DTO.CategoryResponse;
import com.ondoy.SK8.DTO.ProductResponse;
import com.ondoy.SK8.Model.Category;
import com.ondoy.SK8.Model.Product;
import com.ondoy.SK8.Repo.CategoryRepository;
import com.ondoy.SK8.Repo.ProductRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public List<ProductResponse> getProducts(String category, String q, String sort) {
        List<Product> products;

        if (category != null && !category.isBlank() && !"All".equalsIgnoreCase(category)) {
            products = productRepository.findByCategory_CategoryNameIgnoreCaseOrderByProductNameAsc(category.trim());
        } else if (q != null && !q.isBlank()) {
            String query = q.trim();
            products = productRepository.findByProductNameContainingIgnoreCaseOrBrandContainingIgnoreCaseOrTagsContainingIgnoreCase(
                    query,
                    query,
                    query
            );
        } else {
            products = productRepository.findAll(Sort.by(Sort.Direction.ASC, "productName"));
        }

        if (q != null && !q.isBlank() && category != null && !category.isBlank() && !"All".equalsIgnoreCase(category)) {
            String query = q.trim().toLowerCase();
            products = products.stream()
                    .filter(product ->
                            contains(product.getProductName(), query) ||
                            contains(product.getBrand(), query) ||
                            contains(product.getTags(), query))
                    .toList();
        }

        return sortProducts(products, sort).stream().map(this::toProductResponse).toList();
    }

    public ProductResponse getProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Product not found: " + id));
        return toProductResponse(product);
    }

    public List<CategoryResponse> getCategories() {
        return categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "categoryName"))
                .stream()
                .map(this::toCategoryResponse)
                .toList();
    }

    private List<Product> sortProducts(List<Product> products, String sort) {
        if (sort == null || sort.isBlank()) return products;

        return switch (sort) {
            case "Top Rated" -> products.stream()
                    .sorted(Comparator.comparing(Product::getRating, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
                    .toList();
            case "Price: Low to High" -> products.stream()
                    .sorted(Comparator.comparing(Product::getPrice))
                    .toList();
            case "Price: High to Low" -> products.stream()
                    .sorted(Comparator.comparing(Product::getPrice).reversed())
                    .toList();
            case "Newest" -> products.stream()
                    .sorted(Comparator.comparing(Product::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
                    .toList();
            default -> products;
        };
    }

    private boolean contains(String value, String query) {
        return value != null && value.toLowerCase().contains(query);
    }

    private ProductResponse toProductResponse(Product product) {
        Category category = product.getCategory();

        return ProductResponse.builder()
                .id(product.getId())
                .productName(product.getProductName())
                .categoryId(category != null ? category.getId() : null)
                .categoryName(category != null ? category.getCategoryName() : null)
                .brand(product.getBrand())
                .description(product.getDescription())
                .price(product.getPrice())
                .stockQuantity(product.getStockQuantity())
                .imageName(product.getImageName())
                .rating(product.getRating())
                .tags(product.getTags())
                .build();
    }

    private CategoryResponse toCategoryResponse(Category category) {
        return CategoryResponse.builder()
                .id(category.getId())
                .categoryName(category.getCategoryName())
                .description(category.getDescription())
                .build();
    }
}
