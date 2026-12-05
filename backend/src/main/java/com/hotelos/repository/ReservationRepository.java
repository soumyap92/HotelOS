
package com.hotelos.repository;

import com.hotelos.entity.Reservation;
import com.hotelos.entity.ReservationStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReservationRepository
        extends JpaRepository<Reservation, Long> {

    @Query("""
        SELECT COUNT(r) > 0
        FROM Reservation r
        WHERE r.room.id = :roomId
        AND r.status <> :cancelledStatus
        AND r.checkInDate < :checkOutDate
        AND r.checkOutDate > :checkInDate
        AND (:excludeId IS NULL OR r.id <> :excludeId)
    """)
    boolean hasOverlappingReservation(
            @Param("roomId") Long roomId,
            @Param("checkInDate") java.time.LocalDate checkInDate,
            @Param("checkOutDate") java.time.LocalDate checkOutDate,
            @Param("cancelledStatus") ReservationStatus cancelledStatus,
            @Param("excludeId") Long excludeId
    );
}
