package com.hotelos.dto;

public record StaffRequest(
    String name,
    String email,
    String phone,
    String role,
    String department
) {}