package com.hotelos.service;

import com.hotelos.dto.*;
import com.hotelos.entity.*;
import com.hotelos.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class FoodOrderService {

    private final FoodOrderRepository orderRepository;
    private final ReservationRepository reservationRepository;
    private final MenuItemRepository menuRepository;

    public FoodOrderService(
            FoodOrderRepository orderRepository,
            ReservationRepository reservationRepository,
            MenuItemRepository menuRepository) {
        this.orderRepository = orderRepository;
        this.reservationRepository = reservationRepository;
        this.menuRepository = menuRepository;
    }

    @Transactional
    public FoodOrderResponse createOrder(FoodOrderRequest request) {

        Reservation reservation = reservationRepository
                .findById(request.getReservationId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Reservation not found"));

        if (reservation.getStatus() != ReservationStatus.CHECKED_IN) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Food orders are allowed only for checked-in reservations");
        }

        FoodOrder order = new FoodOrder();
        order.setReservation(reservation);

        BigDecimal total = BigDecimal.ZERO;

        for (FoodOrderItemRequest itemRequest : request.getItems()) {

            MenuItem menuItem = menuRepository
                    .findById(itemRequest.getMenuItemId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Menu item not found"));

            if (!menuItem.isAvailable()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        menuItem.getName() + " is currently unavailable");
            }

            BigDecimal unitPrice = menuItem.getPrice();

            BigDecimal subtotal = unitPrice.multiply(
                    BigDecimal.valueOf(itemRequest.getQuantity()));

            FoodOrderItem item = new FoodOrderItem();
            item.setFoodOrder(order);
            item.setMenuItem(menuItem);
            item.setQuantity(itemRequest.getQuantity());
            item.setUnitPrice(unitPrice);
            item.setSubtotal(subtotal);

            order.getItems().add(item);
            total = total.add(subtotal);
        }

        order.setTotalAmount(total);

        FoodOrder savedOrder = orderRepository.save(order);

        return toResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    public List<FoodOrderResponse> getAllOrders() {
        return orderRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public FoodOrderResponse getOrderById(Long id) {
        FoodOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Food order not found"));

        return toResponse(order);
    }

    private FoodOrderResponse toResponse(FoodOrder order) {

        List<FoodOrderItemResponse> items = order.getItems()
                .stream()
                .map(item -> new FoodOrderItemResponse(
                        item.getMenuItem().getId(),
                        item.getMenuItem().getName(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getSubtotal()))
                .toList();

        return new FoodOrderResponse(
                order.getId(),
                order.getReservation().getId(),
                order.getStatus(),
                order.getTotalAmount(),
                order.getOrderedAt(),
                items);
    }
    @Transactional
public FoodOrderResponse updateOrderStatus(
        Long id, UpdateFoodOrderStatusRequest request) {

    FoodOrder order = orderRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Food order not found"));

    order.setStatus(request.getStatus());

    FoodOrder savedOrder = orderRepository.save(order);

    return toResponse(savedOrder);
}
@Transactional
public FoodOrderResponse cancelOrder(Long id) {

    FoodOrder order = orderRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Food order not found"));

    if (order.getStatus() == OrderStatus.SERVED) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Served orders cannot be cancelled");
    }

    if (order.getStatus() == OrderStatus.CANCELLED) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Order is already cancelled");
    }

    order.setStatus(OrderStatus.CANCELLED);

    return toResponse(orderRepository.save(order));
}
}