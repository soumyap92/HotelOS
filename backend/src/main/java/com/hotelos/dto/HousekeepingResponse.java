package com.hotelos.dto;

import com.hotelos.entity.HousekeepingStatus;
import java.time.LocalDateTime;

public record HousekeepingResponse(
    Long id,
    Long roomId,
    String roomNumber,
    String taskDescription,
    String assignedStaff,
    HousekeepingStatus status,
    LocalDateTime createdAt,
    LocalDateTime completedAt
) {}