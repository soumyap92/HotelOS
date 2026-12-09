
package com.hotelos.controller;

import com.hotelos.dto.BillRequest;
import com.hotelos.dto.BillResponse;
import com.hotelos.dto.PaymentRequest;
import com.hotelos.dto.PaymentResponse;
import com.hotelos.service.BillingService;
import com.hotelos.dto.PaymentResponse;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/billing")
@CrossOrigin(origins = "http://localhost:5173")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    // Generate bill after checkout
    @PostMapping("/reservations/{reservationId}/generate")
    public BillResponse generateBill(
            @PathVariable Long reservationId,
            @Valid @RequestBody BillRequest request) {

        return billingService.generateBill(
                reservationId,
                request.getAdditionalCharges(),
                request.getTaxRate()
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
    // Get payment history for a bill
@GetMapping("/{billId}/payments")
public List<PaymentResponse> getPaymentHistory(
        @PathVariable Long billId) {

    return billingService.getPaymentHistory(billId);
}
}

