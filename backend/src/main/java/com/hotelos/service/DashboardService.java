package com.hotelos.service;

import com.hotelos.dto.DashboardResponse;
import com.hotelos.repository.*;

import org.springframework.stereotype.Service;

@Service
public class DashboardService {

    private final RoomRepository roomRepository;
    private final CustomerRepository customerRepository;
    private final ReservationRepository reservationRepository;
    private final StaffRepository staffRepository;
    private final FoodOrderRepository foodOrderRepository;
    private final HousekeepingTaskRepository housekeepingRepository;

    public DashboardService(
            RoomRepository roomRepository,
            CustomerRepository customerRepository,
            ReservationRepository reservationRepository,
            StaffRepository staffRepository,
            FoodOrderRepository foodOrderRepository,
            HousekeepingTaskRepository housekeepingRepository) {

        this.roomRepository = roomRepository;
        this.customerRepository = customerRepository;
        this.reservationRepository = reservationRepository;
        this.staffRepository = staffRepository;
        this.foodOrderRepository = foodOrderRepository;
        this.housekeepingRepository = housekeepingRepository;
    }

    public DashboardResponse getDashboard() {

        long available = roomRepository.findAll().stream()
            .filter(room -> "AVAILABLE".equals(room.getStatus()))
            .count();

        long occupied = roomRepository.findAll().stream()
            .filter(room -> "OCCUPIED".equals(room.getStatus()))
            .count();

        return new DashboardResponse(
            roomRepository.count(),
            available,
            occupied,
            customerRepository.count(),
            reservationRepository.count(),
            staffRepository.count(),
            foodOrderRepository.count(),
            housekeepingRepository.count()
        );
    }
}