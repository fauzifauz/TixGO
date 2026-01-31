package com.tixgo.api.repository;

import com.tixgo.api.model.Schedule;
import com.tixgo.api.model.Station;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
        @Query("SELECT s FROM Schedule s WHERE s.originStation = :origin " +
                        "AND s.destinationStation = :destination " +
                        "AND s.departureTime >= :startTime AND s.departureTime <= :endTime")
        List<Schedule> findSchedules(
                        @Param("origin") Station origin,
                        @Param("destination") Station destination,
                        @Param("startTime") LocalDateTime startTime,
                        @Param("endTime") LocalDateTime endTime);
}
