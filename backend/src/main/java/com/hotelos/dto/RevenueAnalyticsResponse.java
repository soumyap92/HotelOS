package com.hotelos.dto;

import java.math.BigDecimal;

public record RevenueAnalyticsResponse(
    BigDecimal totalRevenue,
    BigDecimal todayRevenue,
    BigDecimal monthlyRevenue,
    BigDecimal pendingAmount,
    long totalPayments,
    BigDecimal cashRevenue,
    BigDecimal upiRevenue,
    BigDecimal cardRevenue
) {}
