package com.hotelos.repository;

import com.hotelos.entity.HousekeepingTask;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HousekeepingTaskRepository
        extends JpaRepository<HousekeepingTask, Long> {
}