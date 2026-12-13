package com.hotelos.controller;

import com.hotelos.dto.*;
import com.hotelos.entity.HousekeepingStatus;
import com.hotelos.service.HousekeepingService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/housekeeping")
@CrossOrigin(origins = "http://localhost:5173")
public class HousekeepingController {

    private final HousekeepingService service;

    public HousekeepingController(HousekeepingService service) {
        this.service = service;
    }

    @PostMapping
    public HousekeepingResponse createTask(
            @RequestBody HousekeepingRequest request) {
        return service.createTask(request);
    }

    @GetMapping
    public List<HousekeepingResponse> getAllTasks() {
        return service.getAllTasks();
    }

    @GetMapping("/{id}")
    public HousekeepingResponse getTask(@PathVariable Long id) {
        return service.getTask(id);
    }

    @PatchMapping("/{id}/status")
    public HousekeepingResponse updateStatus(
            @PathVariable Long id,
            @RequestParam HousekeepingStatus status) {
        return service.updateStatus(id, status);
    }
    @PatchMapping("/{id}/assign")
public HousekeepingResponse reassignStaff(
        @PathVariable Long id,
        @RequestParam String staffName) {

    return service.reassignStaff(id, staffName);
}
@DeleteMapping("/{id}")
public void deleteTask(@PathVariable Long id) {
    service.deleteTask(id);
}
}
