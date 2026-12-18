package com.hotelos.dto;

public record DashboardResponse(
    long totalRooms,
    long availableRooms,
    long occupiedRooms,
    long totalCustomers,
    long totalReservations,
    long totalStaff,
    long totalFoodOrders,
    long totalHousekeepingTasks
) {}