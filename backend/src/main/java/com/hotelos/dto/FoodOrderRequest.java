package com.hotelos.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class FoodOrderRequest {

    @NotNull(message = "Reservation ID is required")
    private Long reservationId;

    @NotEmpty(message = "An order must contain at least one food item")
    @Valid
    private List<FoodOrderItemRequest> items;

    public Long getReservationId() {
        return reservationId;
    }

    public void setReservationId(Long reservationId) {
        this.reservationId = reservationId;
    }

    public List<FoodOrderItemRequest> getItems() {
        return items;
    }

    public void setItems(List<FoodOrderItemRequest> items) {
        this.items = items;
    }
}