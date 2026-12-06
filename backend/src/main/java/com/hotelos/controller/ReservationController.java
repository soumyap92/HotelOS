
package com.hotelos.controller;

import com.hotelos.dto.ReservationRequest;
import com.hotelos.dto.ReservationResponse;
import com.hotelos.service.ReservationService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@CrossOrigin(origins = "http://localhost:5173")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @PostMapping
    public ReservationResponse createReservation(
            @Valid @RequestBody ReservationRequest request) {
        return reservationService.createReservation(request);
    }

    @GetMapping
    public List<ReservationResponse> getAllReservations() {
        return reservationService.getAllReservations();
    }

    @GetMapping("/{id}")
    public ReservationResponse getReservationById(@PathVariable Long id) {
        return reservationService.getReservationById(id);
    }

    @PutMapping("/{id}")
    public ReservationResponse updateReservation(
            @PathVariable Long id,
            @Valid @RequestBody ReservationRequest request) {
        return reservationService.updateReservation(id, request);
    }

    @PatchMapping("/{id}/cancel")
    public ReservationResponse cancelReservation(@PathVariable Long id) {
        return reservationService.cancelReservation(id);
    }

@PatchMapping("/{id}/check-in")
public ReservationResponse checkIn(@PathVariable Long id) {
    return reservationService.checkIn(id);
}

@PatchMapping("/{id}/check-out")
public ReservationResponse checkOut(@PathVariable Long id) {
    return reservationService.checkOut(id);
}

}
