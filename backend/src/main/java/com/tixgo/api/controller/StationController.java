package com.tixgo.api.controller;

import com.tixgo.api.model.Station;
import com.tixgo.api.repository.StationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api")
public class StationController {
    @Autowired
    private StationRepository stationRepository;

    @GetMapping("/public/stations")
    public List<Station> getAllStations() {
        return stationRepository.findAll();
    }

    @PostMapping("/admin/stations")
    @PreAuthorize("hasRole('ADMIN')")
    public Station createStation(@RequestBody Station station) {
        return stationRepository.save(station);
    }

    @PutMapping("/admin/stations/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Station> updateStation(@PathVariable Long id, @RequestBody Station stationDetails) {
        Station station = stationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Station not found with id: " + id));

        station.setName(stationDetails.getName());
        station.setCode(stationDetails.getCode());
        station.setLocation(stationDetails.getLocation());

        final Station updatedStation = stationRepository.save(station);
        return ResponseEntity.ok(updatedStation);
    }

    @DeleteMapping("/admin/stations/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteStation(@PathVariable Long id) {
        Station station = stationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Station not found with id: " + id));

        stationRepository.delete(station);
        return ResponseEntity.ok().build();
    }
}
