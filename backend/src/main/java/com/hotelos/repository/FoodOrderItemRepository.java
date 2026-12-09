package com.hotelos.repository;

import com.hotelos.entity.FoodOrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FoodOrderItemRepository
        extends JpaRepository<FoodOrderItem, Long> {
}