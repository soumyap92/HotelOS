
package com.hotelos.controller;

import com.hotelos.dto.BillResponse;
import com.hotelos.dto.PaymentRequest;
import com.hotelos.dto.PaymentResponse;
import com.hotelos.service.BillingService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/billing")
@CrossOrigin(origins = "http://localhost:5173")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    // Generate bill
    @PostMapping("/generate/{reservationId}")
    public BillResponse generateBill(
            @PathVariable Long reservationId,
            @RequestParam(defaultValue = "0.00") BigDecimal additionalCharges,
            @RequestParam(defaultValue = "5.00") BigDecimal taxRate) {

        return billingService.generateBill(
                reservationId,
                additionalCharges,
                taxRate
        );
    }

    // Get all bills
    @GetMapping
    public List<BillResponse> getAllBills() {
        return billingService.getAllBills();
    }

    // Get bill by ID
    @GetMapping("/{billId}")
    public BillResponse getBillById(
            @PathVariable Long billId) {

        return billingService.getBillById(billId);
    }

    // Record payment
    @PostMapping("/{billId}/payments")
    public BillResponse recordPayment(
            @PathVariable Long billId,
            @Valid @RequestBody PaymentRequest request) {

        return billingService.recordPayment(billId, request);
    }

    // Get payment history
    @GetMapping("/{billId}/payments")
    public List<PaymentResponse> getPaymentHistory(
            @PathVariable Long billId) {

        return billingService.getPaymentHistory(billId);
    }
}
