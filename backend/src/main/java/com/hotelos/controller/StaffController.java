
package com.hotelos.controller;

import com.hotelos.dto.StaffRequest;
import com.hotelos.entity.Staff;
import com.hotelos.service.StaffService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/staff")
@CrossOrigin(origins = "http://localhost:5173")
public class StaffController {

    private final StaffService service;

    public StaffController(StaffService service) {
        this.service = service;
    }

    @PostMapping
    public Staff create(@RequestBody StaffRequest request) {
        return service.create(request);
    }

    @GetMapping
    public List<Staff> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Staff getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PutMapping("/{id}")
    public Staff update(
            @PathVariable Long id,
            @RequestBody StaffRequest request) {
        return service.update(id, request);
    }

    @PatchMapping("/{id}/availability")
    public Staff updateAvailability(
            @PathVariable Long id,
            @RequestParam String availability) {
        return service.updateAvailability(id, availability);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
