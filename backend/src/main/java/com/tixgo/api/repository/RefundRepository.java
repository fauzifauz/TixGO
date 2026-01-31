package com.tixgo.api.repository;

import com.tixgo.api.model.Booking;
import com.tixgo.api.model.Refund;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RefundRepository extends JpaRepository<Refund, Long> {
    Optional<Refund> findByBooking(Booking booking);
}
