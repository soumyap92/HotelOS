package com.hotelos.dto;

import com.hotelos.entity.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class FoodOrderResponse {

    private Long id;
    private Long reservationId;
    private OrderStatus status;
    private BigDecimal totalAmount;
    private LocalDateTime orderedAt;
    private List<FoodOrderItemResponse> items;

    public FoodOrderResponse(Long id, Long reservationId,
            OrderStatus status, BigDecimal totalAmount,
            LocalDateTime orderedAt, List<FoodOrderItemResponse> items) {
        this.id = id;
        this.reservationId = reservationId;
        this.status = status;
        this.totalAmount = totalAmount;
        this.orderedAt = orderedAt;
        this.items = items;
    }

    public Long getId() { return id; }
    public Long getReservationId() { return reservationId; }
    public OrderStatus getStatus() { return status; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public LocalDateTime getOrderedAt() { return orderedAt; }
    public List<FoodOrderItemResponse> getItems() { return items; }
}