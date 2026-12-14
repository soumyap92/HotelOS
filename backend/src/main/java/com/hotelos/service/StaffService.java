
package com.hotelos.service;

import com.hotelos.dto.StaffRequest;
import com.hotelos.entity.Staff;
import com.hotelos.repository.StaffRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class StaffService {

    private final StaffRepository repository;

    public StaffService(StaffRepository repository) {
        this.repository = repository;
    }

    public Staff create(StaffRequest request) {
        Staff staff = new Staff();
        staff.setName(request.name());
        staff.setEmail(request.email());
        staff.setPhone(request.phone());
        staff.setRole(request.role());
        staff.setDepartment(request.department());
        return repository.save(staff);
    }

    public List<Staff> getAll() {
        return repository.findAll();
    }

    public Staff getById(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Staff not found"));
    }

    public Staff update(Long id, StaffRequest request) {
        Staff staff = getById(id);
        staff.setName(request.name());
        staff.setEmail(request.email());
        staff.setPhone(request.phone());
        staff.setRole(request.role());
        staff.setDepartment(request.department());
        return repository.save(staff);
    }

    public Staff updateAvailability(Long id, String availability) {
        Staff staff = getById(id);
        staff.setAvailability(availability.toUpperCase());
        return repository.save(staff);
    }

    public void delete(Long id) {
        repository.delete(getById(id));
    }
}
