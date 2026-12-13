
package com.hotelos.service;

import com.hotelos.dto.*;
import com.hotelos.entity.*;
import com.hotelos.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class HousekeepingService {

    private final HousekeepingTaskRepository taskRepository;
    private final RoomRepository roomRepository;

    public HousekeepingService(
            HousekeepingTaskRepository taskRepository,
            RoomRepository roomRepository) {

        this.taskRepository = taskRepository;
        this.roomRepository = roomRepository;
    }

    // CREATE HOUSEKEEPING TASK
    public HousekeepingResponse createTask(HousekeepingRequest request) {

        Room room = roomRepository.findById(request.roomId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Room not found"));

        HousekeepingTask task = new HousekeepingTask();

        task.setRoom(room);
        task.setTaskDescription(request.taskDescription());
        task.setAssignedStaff(request.assignedStaff());

        // Mark room as dirty
        room.setStatus("DIRTY");
        roomRepository.save(room);

        return toResponse(taskRepository.save(task));
    }

    // GET ALL TASKS
    public List<HousekeepingResponse> getAllTasks() {

        return taskRepository.findAll()
            .stream()
            .map(this::toResponse)
            .toList();
    }

    // GET TASK BY ID
    public HousekeepingResponse getTask(Long id) {

        HousekeepingTask task = taskRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Task not found"));

        return toResponse(task);
    }

    // UPDATE TASK STATUS
    public HousekeepingResponse updateStatus(
            Long id, HousekeepingStatus status) {

        HousekeepingTask task = taskRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Task not found"));

        task.setStatus(status);

        Room room = task.getRoom();

        if (status == HousekeepingStatus.PENDING) {

            room.setStatus("DIRTY");
            task.setCompletedAt(null);

        } else if (status == HousekeepingStatus.IN_PROGRESS) {

            room.setStatus("CLEANING");
            task.setCompletedAt(null);

        } else if (status == HousekeepingStatus.COMPLETED) {

            room.setStatus("CLEAN");
            task.setCompletedAt(LocalDateTime.now());

        }

        roomRepository.save(room);

        return toResponse(taskRepository.save(task));
    }

    // CONVERT ENTITY TO RESPONSE DTO
    private HousekeepingResponse toResponse(HousekeepingTask task) {

        return new HousekeepingResponse(
            task.getId(),
            task.getRoom().getId(),
            task.getRoom().getRoomNumber(),
            task.getTaskDescription(),
            task.getAssignedStaff(),
            task.getStatus(),
            task.getCreatedAt(),
            task.getCompletedAt()
        );
    }
    public HousekeepingResponse reassignStaff(Long id, String staffName) {

    HousekeepingTask task = taskRepository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND, "Task not found"));

    task.setAssignedStaff(staffName);

    return toResponse(taskRepository.save(task));
}
public void deleteTask(Long id) {

    HousekeepingTask task = taskRepository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND, "Task not found"));

    taskRepository.delete(task);
}
}

