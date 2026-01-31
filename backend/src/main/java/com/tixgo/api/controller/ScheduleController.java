package com.tixgo.api.controller;

import com.tixgo.api.model.Schedule;
import com.tixgo.api.model.Station;
import com.tixgo.api.repository.ScheduleRepository;
import com.tixgo.api.repository.StationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api")
public class ScheduleController {
    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private StationRepository stationRepository;

    @Autowired
    private com.tixgo.api.repository.BookingRepository bookingRepository;

    @GetMapping("/public/schedules/{id}/seats")
    public List<String> getTakenSeats(@PathVariable Long id) {
        return bookingRepository.findBookedSeatsByScheduleId(id);
    }

    @GetMapping("/public/schedules")
    public List<Schedule> getAllPublicSchedules() {
        return scheduleRepository.findAll();
    }

    @GetMapping("/public/schedules/search")
    public List<Schedule> searchSchedules(
            @RequestParam Long originId,
            @RequestParam Long destinationId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {

        Station origin = stationRepository.findById(originId).orElseThrow();
        Station destination = stationRepository.findById(destinationId).orElseThrow();

        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.atTime(LocalTime.MAX);

        return scheduleRepository.findSchedules(origin, destination, startOfDay, endOfDay);
    }

    @GetMapping("/admin/schedules")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Schedule> getAllSchedules() {
        return scheduleRepository.findAll();
    }

    @PostMapping("/admin/schedules")
    @PreAuthorize("hasRole('ADMIN')")
    public Schedule createSchedule(@RequestBody Schedule schedule) {
        return scheduleRepository.save(schedule);
    }

    @PutMapping("/admin/schedules/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Schedule> updateSchedule(@PathVariable Long id, @RequestBody Schedule scheduleDetails) {
        Schedule schedule = scheduleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Schedule not found with id: " + id));

        schedule.setTrain(scheduleDetails.getTrain());
        schedule.setOriginStation(scheduleDetails.getOriginStation());
        schedule.setDestinationStation(scheduleDetails.getDestinationStation());
        schedule.setDepartureTime(scheduleDetails.getDepartureTime());
        schedule.setArrivalTime(scheduleDetails.getArrivalTime());
        schedule.setPrice(scheduleDetails.getPrice());

        final Schedule updatedSchedule = scheduleRepository.save(schedule);
        return ResponseEntity.ok(updatedSchedule);
    }

    @DeleteMapping("/admin/schedules/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteSchedule(@PathVariable Long id) {
        Schedule schedule = scheduleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Schedule not found with id: " + id));

        scheduleRepository.delete(schedule);
        return ResponseEntity.ok().build();
    }
}
