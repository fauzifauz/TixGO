package com.tixgo.api.repository;

import com.tixgo.api.model.Booking;
import com.tixgo.api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByCustomer(User customer);

    Optional<Booking> findByBookingCode(String bookingCode);

    @org.springframework.data.jpa.repository.Query("SELECT p.seatNumber FROM Booking b JOIN b.passengers p WHERE b.schedule.id = :scheduleId AND b.status <> com.tixgo.api.model.BookingStatus.CANCELED")
    List<String> findBookedSeatsByScheduleId(
            @org.springframework.data.repository.query.Param("scheduleId") Long scheduleId);
}
