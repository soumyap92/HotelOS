
package com.hotelos.service;

import com.hotelos.dto.RevenueAnalyticsResponse;
import com.hotelos.entity.*;
import com.hotelos.repository.*;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;

@Service
public class RevenueAnalyticsService {

    private final PaymentRepository paymentRepository;
    private final BillRepository billRepository;

    public RevenueAnalyticsService(
            PaymentRepository paymentRepository,
            BillRepository billRepository) {

        this.paymentRepository = paymentRepository;
        this.billRepository = billRepository;
    }

    public RevenueAnalyticsResponse getRevenueAnalytics() {

        LocalDate today = LocalDate.now();
        YearMonth currentMonth = YearMonth.now();

        BigDecimal totalRevenue = BigDecimal.ZERO;
        BigDecimal todayRevenue = BigDecimal.ZERO;
        BigDecimal monthlyRevenue = BigDecimal.ZERO;

        BigDecimal cashRevenue = BigDecimal.ZERO;
        BigDecimal upiRevenue = BigDecimal.ZERO;
        BigDecimal cardRevenue = BigDecimal.ZERO;

        var payments = paymentRepository.findAll();

        for (Payment payment : payments) {

            BigDecimal amount = payment.getAmount();

            totalRevenue = totalRevenue.add(amount);

            if (payment.getPaidAt() != null) {

                LocalDate paymentDate = payment.getPaidAt().toLocalDate();

                if (paymentDate.equals(today)) {
                    todayRevenue = todayRevenue.add(amount);
                }

                if (YearMonth.from(paymentDate).equals(currentMonth)) {
                    monthlyRevenue = monthlyRevenue.add(amount);
                }
            }

            if (payment.getPaymentMethod() == PaymentMethod.CASH) {
                cashRevenue = cashRevenue.add(amount);
            } else if (payment.getPaymentMethod() == PaymentMethod.UPI) {
                upiRevenue = upiRevenue.add(amount);
            } else if (payment.getPaymentMethod() == PaymentMethod.CARD) {
                cardRevenue = cardRevenue.add(amount);
            }
        }

        BigDecimal pendingAmount = billRepository.findAll()
            .stream()
            .map(bill -> bill.getTotalAmount()
                .subtract(bill.getAmountPaid()))
            .filter(amount -> amount.compareTo(BigDecimal.ZERO) > 0)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new RevenueAnalyticsResponse(
            totalRevenue,
            todayRevenue,
            monthlyRevenue,
            pendingAmount,
            payments.size(),
            cashRevenue,
            upiRevenue,
            cardRevenue
        );
    }
}
