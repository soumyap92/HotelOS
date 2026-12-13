package com.hotelos.dto;

public record HousekeepingRequest(
    Long roomId,
    String taskDescription,
    String assignedStaff
) {}
