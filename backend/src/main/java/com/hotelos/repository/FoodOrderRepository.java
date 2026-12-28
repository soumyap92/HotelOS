
package com.hotelos.repository;

import com.hotelos.entity.FoodOrder;
import com.hotelos.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FoodOrderRepository extends JpaRepository<FoodOrder, Long> {

    List<FoodOrder> findByReservationId(Long reservationId);

    List<FoodOrder> findByReservationIdAndStatusNot(
            Long reservationId,
            OrderStatus status
    );
}
