package com.tixgo.api.controller;

import com.tixgo.api.dto.request.BookingRequest;
import com.tixgo.api.model.Booking;
import com.tixgo.api.model.User;
import com.tixgo.api.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private com.tixgo.api.service.StripeService stripeService;

    @Autowired
    private com.tixgo.api.service.PdfService pdfService;

    @GetMapping("/bookings/{code}/download")
    public ResponseEntity<?> downloadTicket(@PathVariable String code) {
        Booking booking = bookingService.getBookingByCode(code);
        if (booking.getStatus() != com.tixgo.api.model.BookingStatus.PAID) {
            return ResponseEntity.status(403).body("Tiket belum lunas. Silakan lakukan pembayaran terlebih dahulu.");
        }

        java.io.ByteArrayInputStream bis = pdfService.generateTicketPdf(booking);

        org.springframework.core.io.InputStreamResource resource = new org.springframework.core.io.InputStreamResource(
                bis);

        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=TixGO_Ticket_" + code + ".pdf")
                .contentType(org.springframework.http.MediaType.APPLICATION_PDF)
                .body(resource);
    }

    @PostMapping("/bookings/{code}/initiate-payment")
    public ResponseEntity<?> initiatePayment(@PathVariable String code) {
        try {
            Booking booking = bookingService.getBookingByCode(code);

            // Stripe minimum payment verification (~$0.50)
            if (booking.getTotalPrice().compareTo(new java.math.BigDecimal(8000)) < 0) {
                return ResponseEntity.status(400).body("Error: Total pembayaran (" + booking.getTotalPrice()
                        + ") terlalu kecil untuk Stripe. Minimal Rp 8.000.");
            }

            com.stripe.model.PaymentIntent intent = stripeService.createPaymentIntent(booking.getTotalPrice(), "idr");
            java.util.Map<String, String> response = new java.util.HashMap<>();
            response.put("clientSecret", intent.getClientSecret());
            response.put("id", intent.getId());
            return ResponseEntity.ok(response);
        } catch (com.stripe.exception.StripeException e) {
            return ResponseEntity.status(500).body("Error creating payment intent: " + e.getMessage());
        }
    }

    @PostMapping("/bookings")
    public ResponseEntity<?> createBooking(@RequestBody BookingRequest request) {
        System.out.println("New booking request for schedule: " + request.getScheduleId());
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Booking booking = bookingService.createBooking(request, user);
        System.out.println("Booking created successfully: " + booking.getBookingCode());
        return ResponseEntity.ok(new com.tixgo.api.dto.response.MessageResponse("Pemesanan Berhasil!"));
    }

    @GetMapping("/history")
    public ResponseEntity<List<Booking>> getHistory() {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(bookingService.getCustomerBookings(user));
    }

    @GetMapping("/{code}")
    public ResponseEntity<Booking> getBooking(@PathVariable String code) {
        return ResponseEntity.ok(bookingService.getBookingByCode(code));
    }

    @PostMapping("/{code}/confirm-payment")
    public ResponseEntity<Booking> confirmPayment(@PathVariable String code, @RequestParam String stripeIntentId) {
        return ResponseEntity.ok(bookingService.confirmPayment(code, stripeIntentId));
    }

    @PostMapping("/bookings/{code}/cancel")
    public ResponseEntity<?> cancelBooking(@PathVariable String code) {
        bookingService.cancelBooking(code);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/admin/bookings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Booking>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    @GetMapping("/public/bookings/booked-seats/{scheduleId}")
    public ResponseEntity<List<String>> getBookedSeats(@PathVariable Long scheduleId) {
        return ResponseEntity.ok(bookingService.getBookedSeats(scheduleId));
    }

    @PostMapping("/bookings/{code}/refund/request")
    public ResponseEntity<?> requestRefund(@PathVariable String code,
            @RequestBody java.util.Map<String, String> request) {
        String reason = request.get("reason");
        bookingService.requestRefund(code, reason);
        return ResponseEntity.ok(new com.tixgo.api.dto.response.MessageResponse("Pengajuan refund berhasil dikirim!"));
    }

    @PostMapping("/admin/bookings/{code}/refund/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> approveRefund(@PathVariable String code) {
        bookingService.approveRefund(code);
        return ResponseEntity.ok(new com.tixgo.api.dto.response.MessageResponse("Refund disetujui!"));
    }

    @PostMapping("/admin/bookings/{code}/refund/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> rejectRefund(@PathVariable String code) {
        bookingService.rejectRefund(code);
        return ResponseEntity.ok(new com.tixgo.api.dto.response.MessageResponse("Refund ditolak!"));
    }
}
