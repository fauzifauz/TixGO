package com.tixgo.api.service;

import com.tixgo.api.dto.request.BookingRequest;
import com.tixgo.api.model.Booking;
import com.tixgo.api.model.User;

import java.util.List;

public interface BookingService {
    Booking createBooking(BookingRequest request, User customer);

    Booking confirmPayment(String bookingCode, String stripeIntentId);

    List<Booking> getCustomerBookings(User customer);

    Booking getBookingByCode(String bookingCode);

    void cancelBooking(String bookingCode);

    List<Booking> getAllBookings();

    List<String> getBookedSeats(Long scheduleId);

    void requestRefund(String bookingCode, String reason);

    void approveRefund(String bookingCode);

    void rejectRefund(String bookingCode);
}
