package com.tixgo.api.controller;

import com.tixgo.api.dto.request.RefundRequest;
import com.tixgo.api.model.Booking;
import com.tixgo.api.model.BookingStatus;
import com.tixgo.api.model.Refund;
import com.tixgo.api.repository.BookingRepository;
import com.tixgo.api.repository.RefundRepository;
import com.tixgo.api.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/refunds")
public class RefundController {

    @Autowired
    private RefundRepository refundRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private EmailService emailService;

    @PostMapping("/request")
    public ResponseEntity<Refund> requestRefund(@RequestBody RefundRequest request) {
        Booking booking = bookingRepository.findByBookingCode(request.getBookingCode()).orElseThrow();

        Refund refund = Refund.builder()
                .booking(booking)
                .amount(request.getAmount())
                .status("PENDING")
                .build();

        return ResponseEntity.ok(refundRepository.save(refund));
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Refund> getAllRefunds() {
        return refundRepository.findAll();
    }

    @PostMapping("/admin/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Refund> approveRefund(@PathVariable Long id) {
        Refund refund = refundRepository.findById(id).orElseThrow();
        refund.setStatus("APPROVED");

        Booking booking = refund.getBooking();
        booking.setStatus(BookingStatus.REFUNDED);
        bookingRepository.save(booking);

        emailService.sendRefundNotificationEmail(booking.getCustomer().getEmail(), booking.getBookingCode(),
                "APPROVED");

        return ResponseEntity.ok(refundRepository.save(refund));
    }
}
