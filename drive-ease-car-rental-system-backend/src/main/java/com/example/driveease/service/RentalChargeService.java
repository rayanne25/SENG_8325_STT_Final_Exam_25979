package com.example.driveease.service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.driveease.model.Rental;
import com.example.driveease.model.RentalCharge;
import com.example.driveease.model.RentalStatus;
import com.example.driveease.repository.RentalChargeRepository;
import com.example.driveease.repository.RentalRepository;

@Service
public class RentalChargeService {

    @Autowired
    private RentalChargeRepository rentalChargeRepository;

    @Autowired
    private RentalRepository rentalRepository;


    // E1: Write a rental charge
    public RentalCharge saveRentalCharge(UUID rentalId, RentalCharge charge) {
        Rental rental = rentalRepository.findById(rentalId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "The rental with that id does not exist"));
        if (rental.getStatus() != RentalStatus.RETURNED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rental charges are only for RETURNED rentals");
        }

        charge.setRental(rental);
        charge.setChargedDate(LocalDate.now());
        return rentalChargeRepository.save(charge);
    }

    // E2: Get customer rental charge history by licence number
    public List<RentalCharge> getChargesByCustomerLicence(String licenceNumber) {
        return rentalChargeRepository.findAll().stream()
                .filter(charge -> charge.getRental().getCustomer().getLicenceNumber().equals(licenceNumber))
                .toList();
    }

    // E3: Delete rental charge
    public void deleteRentalCharge(UUID id) {
        if (!rentalChargeRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "That rental charge with that id does not exist");
        }
        rentalChargeRepository.deleteById(id);
    }

    // E3: Protection helper for Rental deletion endpoint
    public void validateRentalCanBeDeleted(UUID rentalId) {
        if (rentalChargeRepository.existsByRentalId(rentalId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That rental has rental charges, delete them first");
        }
    }

}
