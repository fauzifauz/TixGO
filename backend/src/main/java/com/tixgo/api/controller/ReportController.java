package com.tixgo.api.controller;

import com.tixgo.api.model.BookingStatus;
import com.tixgo.api.repository.BookingRepository;
import com.tixgo.api.repository.ScheduleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin/reports")
@PreAuthorize("hasRole('ADMIN')")
public class ReportController {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    @GetMapping("/sales")
    public Map<String, Object> getSalesReport() {
        Map<String, Object> report = new HashMap<>();

        var allBookings = bookingRepository.findAll();
        long totalBookings = allBookings.size();

        BigDecimal totalRevenue = allBookings.stream()
                .filter(b -> BookingStatus.PAID.equals(b.getStatus()))
                .map(b -> b.getTotalPrice())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long paidCount = allBookings.stream().filter(b -> BookingStatus.PAID.equals(b.getStatus())).count();
        // Count refunded tickets (both approved and pending) as cancellations
        long canceledCount = allBookings.stream()
                .filter(b -> BookingStatus.REFUNDED.equals(b.getStatus()) ||
                        BookingStatus.REFUND_PENDING.equals(b.getStatus()) ||
                        BookingStatus.REFUND_REJECTED.equals(b.getStatus()))
                .count();

        report.put("totalBookings", paidCount);
        report.put("totalRevenue", totalRevenue);
        report.put("canceledCount", canceledCount);
        report.put("successRate", totalBookings > 0 ? (double) paidCount / totalBookings * 100 : 0.0);

        // Generate daily revenue data for the chart (last 7 days)
        List<Map<String, Object>> chartData = new ArrayList<>();
        LocalDate today = LocalDate.now();
        for (int i = 6; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            BigDecimal dayRevenue = allBookings.stream()
                    .filter(b -> BookingStatus.PAID.equals(b.getStatus())
                            && b.getCreatedAt() != null
                            && b.getCreatedAt().toLocalDate().isEqual(date))
                    .map(b -> b.getTotalPrice())
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            Map<String, Object> dayStats = new HashMap<>();
            dayStats.put("label", date.getDayOfWeek().getDisplayName(TextStyle.SHORT, new Locale("id", "ID")));
            dayStats.put("value", dayRevenue);
            chartData.add(dayStats);
        }
        report.put("chartData", chartData);

        return report;
    }
}
