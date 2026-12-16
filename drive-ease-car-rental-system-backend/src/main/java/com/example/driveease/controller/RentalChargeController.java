package com.example.driveease.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.driveease.model.RentalCharge;
import com.example.driveease.repository.RentalChargeRepository;
import com.example.driveease.repository.RentalRepository;
import com.example.driveease.service.ApiService;
import com.example.driveease.service.RentalChargeService;

@RestController
@RequestMapping("/api/rental-charges")
public class RentalChargeController {

    @Autowired
    private RentalChargeService rentalChargeService;

    @Autowired
    private ApiService apiService;

    @Autowired
    private RentalRepository rentalRepository;

    @Autowired
    private RentalChargeRepository rentalChargeRepository;

    // E1: Write rental charge
    @PostMapping
    public ResponseEntity<String> saveRentalCharge(@RequestParam UUID rentalId, @RequestBody RentalCharge charge) {
        if (!rentalRepository.existsById(rentalId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("The rental with that id does not exist");
        }
        try {
            apiService.saveRentalCharge(rentalId, charge);
            return ResponseEntity.status(HttpStatus.CREATED).body("Rental charge saved successfully");
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    // E2: Rental charge history of a customer
    @GetMapping("/customer/{licenceNumber}")
    public ResponseEntity<List<RentalCharge>> getChargesByCustomerLicence(@PathVariable String licenceNumber) {
        return ResponseEntity.ok(rentalChargeRepository.findByCustomerLicenceNumber(licenceNumber));
    }

    // E3: Delete rental charge
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteRentalCharge(@PathVariable UUID id) {
        if (!rentalChargeRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("The rental charge with that id does not exist");
        }
        rentalChargeRepository.deleteById(id);
        return ResponseEntity.ok("Rental charge deleted successfully");
    }

}
