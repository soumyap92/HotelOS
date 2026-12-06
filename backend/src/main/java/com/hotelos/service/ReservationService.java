
package com.hotelos.service;

import com.hotelos.dto.ReservationRequest;
import com.hotelos.dto.ReservationResponse;
import com.hotelos.entity.*;
import com.hotelos.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final CustomerRepository customerRepository;
    private final RoomRepository roomRepository;

    public ReservationService(
            ReservationRepository reservationRepository,
            CustomerRepository customerRepository,
            RoomRepository roomRepository) {

        this.reservationRepository = reservationRepository;
        this.customerRepository = customerRepository;
        this.roomRepository = roomRepository;
    }

    public ReservationResponse createReservation(ReservationRequest request) {

        validateDates(request);

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Room not found"));

        if (!"AVAILABLE".equalsIgnoreCase(room.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Room is not available for booking");
        }

        checkAvailability(
                room.getId(),
                request.getCheckInDate(),
                request.getCheckOutDate(),
                null
        );

        Reservation reservation = new Reservation();
        reservation.setCustomer(customer);
        reservation.setRoom(room);
        reservation.setCheckInDate(request.getCheckInDate());
        reservation.setCheckOutDate(request.getCheckOutDate());
        reservation.setStatus(ReservationStatus.CONFIRMED);

        return toResponse(reservationRepository.save(reservation));
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> getAllReservations() {
        return reservationRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ReservationResponse getReservationById(Long id) {
        return toResponse(findReservation(id));
    }

    public ReservationResponse updateReservation(
            Long id, ReservationRequest request) {

        validateDates(request);

        Reservation reservation = findReservation(id);

        if (reservation.getStatus() == ReservationStatus.CANCELLED
                || reservation.getStatus() == ReservationStatus.CHECKED_IN
                || reservation.getStatus() == ReservationStatus.CHECKED_OUT) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This reservation cannot be modified");
        }

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Room not found"));

        if (!"AVAILABLE".equalsIgnoreCase(room.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Room is not available");
        }

        checkAvailability(
                room.getId(),
                request.getCheckInDate(),
                request.getCheckOutDate(),
                id
        );

        reservation.setCustomer(customer);
        reservation.setRoom(room);
        reservation.setCheckInDate(request.getCheckInDate());
        reservation.setCheckOutDate(request.getCheckOutDate());

        return toResponse(reservationRepository.save(reservation));
    }

    public ReservationResponse cancelReservation(Long id) {
        Reservation reservation = findReservation(id);

        if (reservation.getStatus() == ReservationStatus.CHECKED_IN
                || reservation.getStatus() == ReservationStatus.CHECKED_OUT) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot cancel a checked-in or checked-out reservation");
        }

        reservation.setStatus(ReservationStatus.CANCELLED);

        return toResponse(reservationRepository.save(reservation));
    }

    private Reservation findReservation(Long id) {
        return reservationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Reservation not found"));
    }

    private void validateDates(ReservationRequest request) {
        if (!request.getCheckOutDate().isAfter(request.getCheckInDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Check-out date must be after check-in date");
        }
    }

    private void checkAvailability(
            Long roomId,
            java.time.LocalDate checkIn,
            java.time.LocalDate checkOut,
            Long excludeId) {

        boolean overlapping =
                reservationRepository.hasOverlappingReservation(
                        roomId,
                        checkIn,
                        checkOut,
                        ReservationStatus.CANCELLED,
                        excludeId
                );

        if (overlapping) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Room is already booked for the selected dates");
        }
    }

    private ReservationResponse toResponse(Reservation reservation) {

        ReservationResponse response = new ReservationResponse();

        response.setId(reservation.getId());
        response.setCustomerId(reservation.getCustomer().getId());
        response.setCustomerName(
                reservation.getCustomer().getFirstName() + " "
                + reservation.getCustomer().getLastName()
        );
        response.setRoomId(reservation.getRoom().getId());
        response.setRoomNumber(reservation.getRoom().getRoomNumber());
        response.setCheckInDate(reservation.getCheckInDate());
        response.setCheckOutDate(reservation.getCheckOutDate());
        response.setStatus(reservation.getStatus());

        return response;
    }

public ReservationResponse checkIn(Long reservationId) {

    Reservation reservation = findReservation(reservationId);

    if (reservation.getStatus() != ReservationStatus.CONFIRMED) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Only confirmed reservations can be checked in"
        );
    }

    java.time.LocalDate today = java.time.LocalDate.now();

    if (today.isBefore(reservation.getCheckInDate())) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Check-in date has not arrived yet"
        );
    }

    if (!today.isBefore(reservation.getCheckOutDate())) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Reservation checkout date has already passed"
        );
    }

    Room room = reservation.getRoom();

    if ("OCCUPIED".equalsIgnoreCase(room.getStatus())) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Room is already occupied"
        );
    }

    reservation.setStatus(ReservationStatus.CHECKED_IN);
    room.setStatus("OCCUPIED");

    reservationRepository.save(reservation);

    return toResponse(reservation);
}

public ReservationResponse checkOut(Long reservationId) {

    Reservation reservation = findReservation(reservationId);

    if (reservation.getStatus() != ReservationStatus.CHECKED_IN) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Guest must be checked in before checkout"
        );
    }

    Room room = reservation.getRoom();

    reservation.setStatus(ReservationStatus.CHECKED_OUT);
    room.setStatus("AVAILABLE");

    reservationRepository.save(reservation);

    return toResponse(reservation);
}

}
