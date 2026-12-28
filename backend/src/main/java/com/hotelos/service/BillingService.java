
package com.hotelos.service;

import com.hotelos.dto.BillResponse;
import com.hotelos.dto.PaymentRequest;
import com.hotelos.dto.PaymentResponse;
import com.hotelos.entity.*;
import com.hotelos.repository.BillRepository;
import com.hotelos.repository.PaymentRepository;
import com.hotelos.repository.ReservationRepository;
import com.hotelos.repository.FoodOrderRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@Transactional
public class BillingService {

    private final BillRepository billRepository;
    private final PaymentRepository paymentRepository;
    private final ReservationRepository reservationRepository;
    private final FoodOrderRepository foodOrderRepository;

    public BillingService(
            BillRepository billRepository,
            PaymentRepository paymentRepository,
            ReservationRepository reservationRepository,
            FoodOrderRepository foodOrderRepository) {

        this.billRepository = billRepository;
        this.paymentRepository = paymentRepository;
        this.reservationRepository = reservationRepository;
        this.foodOrderRepository = foodOrderRepository;
    }

    // Generate bill with automatic restaurant charges
    public BillResponse generateBill(
            Long reservationId,
            BigDecimal additionalCharges,
            BigDecimal taxRate) {

        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Reservation not found"));

        if (reservation.getStatus() != ReservationStatus.CHECKED_OUT) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bill can only be generated after checkout");
        }

        if (billRepository.existsByReservationId(reservationId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bill already exists for this reservation");
        }

        if (additionalCharges == null ||
                additionalCharges.compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Additional charges cannot be negative");
        }

        if (taxRate == null ||
                taxRate.compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tax rate cannot be negative");
        }

        long nights = ChronoUnit.DAYS.between(
                reservation.getCheckInDate(),
                reservation.getCheckOutDate());

        if (nights <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid reservation dates");
        }

        // Calculate room charges
        BigDecimal roomCharge = reservation.getRoom().getPrice()
                .multiply(BigDecimal.valueOf(nights));

        // Calculate food charges from non-cancelled orders
        BigDecimal foodCharges = foodOrderRepository
                .findByReservationIdAndStatusNot(
                        reservationId,
                        OrderStatus.CANCELLED)
                .stream()
                .map(FoodOrder::getTotalAmount)
                .filter(amount -> amount != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Calculate subtotal
        BigDecimal subtotal = roomCharge
                .add(foodCharges)
                .add(additionalCharges);

        // Calculate tax
        BigDecimal taxAmount = subtotal
                .multiply(taxRate)
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        BigDecimal totalAmount = subtotal.add(taxAmount);

        Bill bill = new Bill();

        bill.setReservation(reservation);
        bill.setRoomCharge(roomCharge);
        bill.setFoodCharges(foodCharges);
        bill.setAdditionalCharges(additionalCharges);
        bill.setTaxRate(taxRate);
        bill.setTaxAmount(taxAmount);
        bill.setTotalAmount(totalAmount);
        bill.setAmountPaid(BigDecimal.ZERO);
        bill.setPaymentStatus(PaymentStatus.PENDING);

        Bill savedBill = billRepository.save(bill);

        return toResponse(savedBill);
    }

    // Convert Bill entity into response DTO
    private BillResponse toResponse(Bill bill) {

        BillResponse response = new BillResponse();

        response.setId(bill.getId());
        response.setReservationId(bill.getReservation().getId());

        String customerName =
                bill.getReservation().getCustomer().getFirstName()
                + " "
                + bill.getReservation().getCustomer().getLastName();

        response.setCustomerName(customerName);

        response.setRoomNumber(
                bill.getReservation().getRoom().getRoomNumber());

        response.setRoomCharge(bill.getRoomCharge());
        response.setFoodCharges(bill.getFoodCharges());
        response.setAdditionalCharges(bill.getAdditionalCharges());
        response.setTaxRate(bill.getTaxRate());
        response.setTaxAmount(bill.getTaxAmount());
        response.setTotalAmount(bill.getTotalAmount());
        response.setAmountPaid(bill.getAmountPaid());

        response.setBalanceDue(
                bill.getTotalAmount().subtract(bill.getAmountPaid()));

        response.setPaymentStatus(bill.getPaymentStatus());
        response.setCreatedAt(bill.getCreatedAt());

        return response;
    }

    // Get bill by ID
    @Transactional(readOnly = true)
    public BillResponse getBillById(Long billId) {

        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Bill not found"));

        return toResponse(bill);
    }

    // Get all bills
    @Transactional(readOnly = true)
    public List<BillResponse> getAllBills() {

        return billRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Record a payment
    public BillResponse recordPayment(
            Long billId,
            PaymentRequest request) {

        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Bill not found"));

        BigDecimal amount = request.getAmount();

        if (amount == null ||
                amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Payment amount must be greater than zero");
        }

        if (request.getPaymentMethod() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Payment method is required");
        }

        BigDecimal balance = bill.getTotalAmount()
                .subtract(bill.getAmountPaid());

        if (amount.compareTo(balance) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Payment cannot exceed the remaining balance");
        }

        Payment payment = new Payment();

        payment.setBill(bill);
        payment.setAmount(amount);
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setTransactionReference(
                request.getTransactionReference());

        paymentRepository.save(payment);

        BigDecimal updatedAmountPaid = bill.getAmountPaid()
                .add(amount);

        bill.setAmountPaid(updatedAmountPaid);

        if (updatedAmountPaid.compareTo(bill.getTotalAmount()) == 0) {
            bill.setPaymentStatus(PaymentStatus.PAID);
        } else {
            bill.setPaymentStatus(PaymentStatus.PARTIALLY_PAID);
        }

        billRepository.save(bill);

        return toResponse(bill);
    }

    // Get payment history
    @Transactional(readOnly = true)
    public List<PaymentResponse> getPaymentHistory(Long billId) {

        if (!billRepository.existsById(billId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Bill not found");
        }

        return paymentRepository.findByBillId(billId)
                .stream()
                .map(payment -> {
                    PaymentResponse response = new PaymentResponse();

                    response.setId(payment.getId());
                    response.setBillId(payment.getBill().getId());
                    response.setAmount(payment.getAmount());
                    response.setPaymentMethod(payment.getPaymentMethod());
                    response.setTransactionReference(
                            payment.getTransactionReference());
                    response.setPaidAt(payment.getPaidAt());

                    return response;
                })
                .toList();
    }
}
