
package com.hotelos.controller;

import com.hotelos.dto.FoodOrderRequest;
import com.hotelos.dto.FoodOrderResponse;
import com.hotelos.dto.UpdateFoodOrderStatusRequest;
import com.hotelos.service.FoodOrderService;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173")
public class FoodOrderController {

    private final FoodOrderService foodOrderService;

    public FoodOrderController(FoodOrderService foodOrderService) {
        this.foodOrderService = foodOrderService;
    }

    @PostMapping
    public FoodOrderResponse createOrder(
            @Valid @RequestBody FoodOrderRequest request) {
        return foodOrderService.createOrder(request);
    }

    @GetMapping
    public List<FoodOrderResponse> getAllOrders() {
        return foodOrderService.getAllOrders();
    }

    @GetMapping("/{id}")
    public FoodOrderResponse getOrderById(@PathVariable Long id) {
        return foodOrderService.getOrderById(id);
    }
    @PatchMapping("/{id}/status")
public FoodOrderResponse updateOrderStatus(
        @PathVariable Long id,
        @Valid @RequestBody UpdateFoodOrderStatusRequest request) {

    return foodOrderService.updateOrderStatus(id, request);
}
@PatchMapping("/{id}/cancel")
public FoodOrderResponse cancelOrder(@PathVariable Long id) {
    return foodOrderService.cancelOrder(id);
}
}

