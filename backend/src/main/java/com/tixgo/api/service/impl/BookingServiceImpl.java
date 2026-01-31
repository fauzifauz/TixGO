package com.tixgo.api.service.impl;

import com.tixgo.api.dto.request.BookingRequest;
import com.tixgo.api.model.*;
import com.tixgo.api.repository.BookingRepository;
// PromoRepository import removed
import com.tixgo.api.repository.ScheduleRepository;
import com.tixgo.api.service.BookingService;
import com.tixgo.api.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class BookingServiceImpl implements BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    // PromoRepository dependency removed

    @Autowired
    private EmailService emailService;

    @Override
    @Transactional
    public Booking createBooking(BookingRequest request, User customer) {
        Schedule schedule = scheduleRepository.findById(request.getScheduleId())
                .orElseThrow(() -> new RuntimeException("Schedule not found"));

        if (request.getPassengers() == null || request.getPassengers().isEmpty()) {
            throw new RuntimeException("Minimal satu penumpang diperlukan");
        }

        // Capacity check
        int requestedQuantity = request.getPassengers().size();
        List<String> bookedSeats = bookingRepository.findBookedSeatsByScheduleId(schedule.getId());
        int availableSeats = schedule.getTrain().getCapacity() - bookedSeats.size();

        if (requestedQuantity > availableSeats) {
            throw new RuntimeException("Kapasitas tidak mencukupi. Tersisa " + availableSeats + " kursi.");
        }

        BigDecimal totalPrice = schedule.getPrice().multiply(new BigDecimal(requestedQuantity));
        BigDecimal discountApplied = BigDecimal.ZERO;
        // Validasi promo removed

        Booking booking = Booking.builder()
                .customer(customer)
                .schedule(schedule)
                .bookingCode("TGO-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .totalPrice(totalPrice)
                // promo removed
                // discountApplied removed
                .status(BookingStatus.PENDING)
                .build();

        booking.setPassengers(request.getPassengers().stream().map(pDto -> Passenger.builder()
                .booking(booking)
                .name(pDto.getName())
                .age(pDto.getAge())
                .identityNumber(pDto.getIdentityNumber())
                .seatNumber(pDto.getSeatNumber())
                .build()).collect(Collectors.toList()));

        return bookingRepository.save(booking);
    }

    @Override
    @Transactional
    public Booking confirmPayment(String bookingCode, String stripeIntentId) {
        Booking booking = bookingRepository.findByBookingCode(bookingCode)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus(BookingStatus.PAID);
        booking.setStripePaymentIntentId(stripeIntentId);

        Booking savedBooking = bookingRepository.save(booking);
        emailService.sendBookingConfirmationEmail(booking.getCustomer().getEmail(), booking.getBookingCode());
        emailService.sendAdminPaymentNotification(booking);

        return savedBooking;
    }

    @Override
    public List<Booking> getCustomerBookings(User customer) {
        return bookingRepository.findByCustomer(customer);
    }

    @Override
    public Booking getBookingByCode(String bookingCode) {
        return bookingRepository.findByBookingCode(bookingCode).orElseThrow();
    }

    @Override
    @Transactional
    public void cancelBooking(String bookingCode) {
        Booking booking = bookingRepository.findByBookingCode(bookingCode).orElseThrow();
        booking.setStatus(BookingStatus.CANCELED);
        bookingRepository.save(booking);
    }

    @Override
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    @Override
    public List<String> getBookedSeats(Long scheduleId) {
        return bookingRepository.findBookedSeatsByScheduleId(scheduleId);
    }

    @Override
    @Transactional
    public void requestRefund(String bookingCode, String reason) {
        Booking booking = bookingRepository.findByBookingCode(bookingCode)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (booking.getStatus() != BookingStatus.PAID) {
            throw new RuntimeException("Hanya tiket dengan status LUNAS yang bisa diajukan refund");
        }

        booking.setStatus(BookingStatus.REFUND_PENDING);
        booking.setRefundReason(reason);
        bookingRepository.save(booking);

        emailService.sendRefundRequestAdminNotification(booking);
        emailService.sendRefundStatusUserUpdate(booking, "Menunggu Persetujuan");
    }

    @Override
    @Transactional
    public void approveRefund(String bookingCode) {
        Booking booking = bookingRepository.findByBookingCode(bookingCode)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (booking.getStatus() != BookingStatus.REFUND_PENDING) {
            throw new RuntimeException("Hanya tiket dengan status REFUND_PENDING yang bisa disetujui");
        }

        booking.setStatus(BookingStatus.REFUNDED);
        bookingRepository.save(booking);

        emailService.sendRefundStatusUserUpdate(booking, "Setuju");
    }

    @Override
    @Transactional
    public void rejectRefund(String bookingCode) {
        Booking booking = bookingRepository.findByBookingCode(bookingCode)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (booking.getStatus() != BookingStatus.REFUND_PENDING) {
            throw new RuntimeException("Hanya tiket dengan status REFUND_PENDING yang bisa ditolak");
        }

        booking.setStatus(BookingStatus.REFUND_REJECTED);
        bookingRepository.save(booking);

        emailService.sendRefundStatusUserUpdate(booking, "Di TolAK");
    }
}
