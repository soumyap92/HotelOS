package com.hotelos.dto;

import com.hotelos.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;

public class UpdateFoodOrderStatusRequest {

    @NotNull
    private OrderStatus status;

    public OrderStatus getStatus() {
        return status;
    }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }
}