package com.tixgo.api.controller;

import com.tixgo.api.model.Train;
import com.tixgo.api.repository.TrainRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin/trains")
@PreAuthorize("hasRole('ADMIN')")
public class TrainController {
    @Autowired
    private TrainRepository trainRepository;

    @GetMapping
    public List<Train> getAllTrains() {
        return trainRepository.findAll();
    }

    @PostMapping
    public Train createTrain(@RequestBody Train train) {
        return trainRepository.save(train);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Train> updateTrain(@PathVariable Long id, @RequestBody Train trainDetails) {
        Train train = trainRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Train not found with id: " + id));

        train.setName(trainDetails.getName());
        train.setCode(trainDetails.getCode());
        train.setType(trainDetails.getType());
        train.setServiceClass(trainDetails.getServiceClass());
        train.setCapacity(trainDetails.getCapacity());

        final Train updatedTrain = trainRepository.save(train);
        return ResponseEntity.ok(updatedTrain);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTrain(@PathVariable Long id) {
        Train train = trainRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Train not found with id: " + id));

        trainRepository.delete(train);
        return ResponseEntity.ok().build();
    }
}
