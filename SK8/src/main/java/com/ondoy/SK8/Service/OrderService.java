package com.ondoy.SK8.Service;

import com.ondoy.SK8.DTO.OrderItemRequest;
import com.ondoy.SK8.DTO.OrderItemResponse;
import com.ondoy.SK8.DTO.OrderRequest;
import com.ondoy.SK8.DTO.OrderResponse;
import com.ondoy.SK8.Model.Order;
import com.ondoy.SK8.Model.OrderItem;
import com.ondoy.SK8.Model.OrderStatus;
import com.ondoy.SK8.Model.Product;
import com.ondoy.SK8.Repo.OrderRepository;
import com.ondoy.SK8.Repo.ProductRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    @Transactional
    public OrderResponse createOrder(OrderRequest req) {
        LocalDate today = LocalDate.now();
        LocalDate deliveryStart = today.plusDays(5);
        LocalDate deliveryEnd = today.plusDays(8);
        boolean hasItems = req.getItems() != null && !req.getItems().isEmpty();

        int qty = safeQuantity(req.getQuantity());
        BigDecimal unitPrice = valueOrZero(req.getUnitPrice());
        BigDecimal totalPrice = req.getTotalPrice() != null
                ? req.getTotalPrice()
                : unitPrice.multiply(BigDecimal.valueOf(qty));

        Order order = Order.builder()
                .userId(req.getUserId())
                .contactName(req.getContactName())
                .phone(req.getPhone())
                .deliveryAddress(req.getDeliveryAddress())
                .paymentMethod(req.getPaymentMethod())
                .notificationMessage("Order received. We will notify you when the status changes.")
                .shape(req.getShape())
                .boardSize(req.getBoardSize())
                .woodColor(req.getWoodColor())
                .woodLabel(req.getWoodLabel())
                .truckFinish(req.getTruckFinish())
                .truckLabel(req.getTruckLabel())
                .truckSize(req.getTruckSize())
                .wheelSize(req.getWheelSize())
                .uploadedImage(req.getUploadedImage())
                .designImageUrl(req.getDesignImageUrl())
                .unitPrice(unitPrice)
                .quantity(qty)
                .totalPrice(totalPrice)
                .status(OrderStatus.PENDING)
                .estimatedDeliveryStart(deliveryStart)
                .estimatedDeliveryEnd(deliveryEnd)
                .build();

        if (hasItems) {
            addOrderItems(order, req.getItems());
            BigDecimal cartTotal = order.getItems().stream()
                    .map(OrderItem::getLineTotal)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            int cartQty = order.getItems().stream()
                    .mapToInt(OrderItem::getQuantity)
                    .sum();

            order.setUnitPrice(cartTotal);
            order.setQuantity(Math.max(1, cartQty));
            order.setTotalPrice(cartTotal);
        }

        Order saved = orderRepository.save(order);
        return toResponse(saved);
    }

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public OrderResponse getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Order not found: " + id));
        return toResponse(order);
    }

    public List<OrderResponse> getOrdersByUser(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatus newStatus) {
        if (newStatus == null) {
            throw new IllegalArgumentException("Status is required");
        }

        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Order not found: " + id));
        order.setStatus(newStatus);
        order.setNotificationMessage("Order status updated to " + newStatus.name().replace("_", " ").toLowerCase() + ".");
        return toResponse(orderRepository.save(order));
    }

    private void addOrderItems(Order order, List<OrderItemRequest> requests) {
        for (OrderItemRequest request : requests) {
            Product product = request.getProductId() != null
                    ? productRepository.findById(request.getProductId()).orElse(null)
                    : null;

            int qty = safeQuantity(request.getQuantity());
            BigDecimal unitPrice = request.getUnitPrice() != null
                    ? request.getUnitPrice()
                    : product != null ? product.getPrice() : BigDecimal.ZERO;
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(qty));

            if (product != null && product.getStockQuantity() != null) {
                product.setStockQuantity(Math.max(0, product.getStockQuantity() - qty));
            }

            OrderItem item = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .productName(product != null ? product.getProductName() : request.getProductName())
                    .categoryName(product != null && product.getCategory() != null
                            ? product.getCategory().getCategoryName()
                            : request.getCategoryName())
                    .imageName(product != null ? product.getImageName() : request.getImageName())
                    .quantity(qty)
                    .unitPrice(unitPrice)
                    .lineTotal(lineTotal)
                    .build();

            order.getItems().add(item);
        }
    }

    private int safeQuantity(Integer quantity) {
        return quantity != null && quantity > 0 ? quantity : 1;
    }

    private BigDecimal valueOrZero(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }

    private OrderResponse toResponse(Order order) {
        return OrderResponse.builder()
                .id(order.getId())
                .userId(order.getUserId())
                .contactName(order.getContactName())
                .phone(order.getPhone())
                .deliveryAddress(order.getDeliveryAddress())
                .paymentMethod(order.getPaymentMethod())
                .notificationMessage(order.getNotificationMessage())
                .shape(order.getShape())
                .boardSize(order.getBoardSize())
                .woodColor(order.getWoodColor())
                .woodLabel(order.getWoodLabel())
                .truckFinish(order.getTruckFinish())
                .truckLabel(order.getTruckLabel())
                .truckSize(order.getTruckSize())
                .wheelSize(order.getWheelSize())
                .uploadedImage(order.getUploadedImage())
                .designImageUrl(order.getDesignImageUrl())
                .unitPrice(order.getUnitPrice())
                .quantity(order.getQuantity())
                .totalPrice(order.getTotalPrice())
                .items(order.getItems().stream().map(this::toItemResponse).toList())
                .status(order.getStatus())
                .estimatedDeliveryStart(order.getEstimatedDeliveryStart())
                .estimatedDeliveryEnd(order.getEstimatedDeliveryEnd())
                .createdAt(order.getCreatedAt())
                .build();
    }

    private OrderItemResponse toItemResponse(OrderItem item) {
        return OrderItemResponse.builder()
                .id(item.getId())
                .productId(item.getProduct() != null ? item.getProduct().getId() : null)
                .productName(item.getProductName())
                .categoryName(item.getCategoryName())
                .imageName(item.getImageName())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .lineTotal(item.getLineTotal())
                .build();
    }
}
