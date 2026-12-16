package com.example.driveease.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.driveease.model.Chauffeur;
import com.example.driveease.model.Customer;
import com.example.driveease.model.LicenceCategory;
import com.example.driveease.model.Rental;
import com.example.driveease.model.RentalCharge;
import com.example.driveease.model.RentalStatus;
import com.example.driveease.model.Vehicle;
import com.example.driveease.repository.ChauffeurRepository;
import com.example.driveease.repository.CustomerRepository;
import com.example.driveease.repository.LicenceCategoryRepository;
import com.example.driveease.repository.RentalChargeRepository;
import com.example.driveease.repository.RentalRepository;
import com.example.driveease.repository.VehicleRepository;

@Service
public class ApiService {

    @Autowired private CustomerRepository customerRepository;
    @Autowired private VehicleRepository vehicleRepository;
    @Autowired private ChauffeurRepository chauffeurRepository;
    @Autowired private LicenceCategoryRepository licenceCategoryRepository;
    @Autowired private RentalRepository rentalRepository;
    @Autowired private RentalChargeRepository rentalChargeRepository;

    // Generic CRUD featchers
    public Optional<?> findEntity(String path, UUID id) {
        return switch (path) {
            case "licence-categories" -> licenceCategoryRepository.findById(id);
            case "vehicles" -> vehicleRepository.findById(id);
            case "chauffeurs" -> chauffeurRepository.findById(id);
            case "customers" -> customerRepository.findById(id);
            case "rentals" -> rentalRepository.findById(id);
            default -> Optional.empty();
        };
    }

    public List<?> findAllEntity(String path) {
        return switch (path) {
            case "licence-categories" -> licenceCategoryRepository.findAll();
            case "vehicles" -> vehicleRepository.findAll();
            case "chauffeurs" -> chauffeurRepository.findAll();
            case "customers" -> customerRepository.findAll();
            case "rentals" -> rentalRepository.findAll();
            default -> List.of();
        };
    }

    public Object saveEntity(String path, Object entity) {
        return switch (path) {
            case "licence-categories" -> licenceCategoryRepository.save((LicenceCategory) entity);
            case "vehicles" -> vehicleRepository.save((Vehicle) entity);
            case "chauffeurs" -> chauffeurRepository.save((Chauffeur) entity);
            case "customers" -> customerRepository.save((Customer) entity);
            case "rentals" -> {
                Rental r = (Rental) entity;
                if (r.getPickupDate().isBefore(LocalDate.now())) {
                    throw new IllegalArgumentException("Rental date cannot be in the past");
                }
                if (rentalRepository.existsByChauffeurIdAndPickupDateAndStatusNot(r.getChauffeur().getId(), r.getPickupDate(), RentalStatus.CANCELLED)) {
                    throw new IllegalStateException("Chauffeur is already booked on that date");
                }
                r.setStatus(RentalStatus.RESERVED);
                yield rentalRepository.save(r);
            }
            default -> null;
        };
    }

    public void deleteEntity(String path, UUID id) {
        if (path.equals("rentals") && rentalChargeRepository.existsByRentalId(id)) {
            throw new IllegalStateException("That rental has rental charges, delete them first");
        }
        switch (path) {
            case "licence-categories" -> licenceCategoryRepository.deleteById(id);
            case "vehicles" -> vehicleRepository.deleteById(id);
            case "chauffeurs" -> chauffeurRepository.deleteById(id);
            case "customers" -> customerRepository.deleteById(id);
            case "rentals" -> rentalRepository.deleteById(id);
        }
    }

    public Object updateEntity(String path, UUID id, Object updatedEntity) {
        return switch (path) {
            case "licence-categories" -> {
                LicenceCategory lc = licenceCategoryRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
                LicenceCategory newLc = (LicenceCategory) updatedEntity;
                lc.setName(newLc.getName());
                yield licenceCategoryRepository.save(lc);
            }
            case "vehicles" -> {
                Vehicle v = vehicleRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
                Vehicle newV = (Vehicle) updatedEntity;
                v.setFleetNumber(newV.getFleetNumber());
                v.setName(newV.getName());
                yield vehicleRepository.save(v);
            }
            case "chauffeurs" -> {
                Chauffeur c = chauffeurRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
                Chauffeur newC = (Chauffeur) updatedEntity;
                c.setFirstName(newC.getFirstName());
                c.setLastName(newC.getLastName());
                c.setPhone(newC.getPhone());
                yield chauffeurRepository.save(c);
            }
            case "customers" -> {
                Customer cust = customerRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
                Customer newCust = (Customer) updatedEntity;
                cust.setFirstName(newCust.getFirstName());
                cust.setLastName(newCust.getLastName());
                cust.setLicenceNumber(newCust.getLicenceNumber());
                cust.setPhone(newCust.getPhone());
                cust.setEmail(newCust.getEmail());
                yield customerRepository.save(cust);
            }
            case "rentals" -> {
                Rental r = rentalRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
                Rental newR = (Rental) updatedEntity;
                r.setPickupDate(newR.getPickupDate());
                r.setDays(newR.getDays());
                r.setDestination(newR.getDestination());
                yield rentalRepository.save(r);
            }
            default -> null;
        };
    }

    // Business rule D2: Status transition flow
    @Transactional
    public void updateRentalStatus(UUID id, RentalStatus newStatus) {
        Rental rental = rentalRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        RentalStatus current = rental.getStatus();

        boolean valid = switch (current) {
            case RESERVED -> newStatus == RentalStatus.PICKED_UP || newStatus == RentalStatus.CANCELLED;
            case PICKED_UP -> newStatus == RentalStatus.RETURNED || newStatus == RentalStatus.CANCELLED;
            case RETURNED, CANCELLED -> false;
        };

        if (!valid) {
            throw new IllegalArgumentException("Cannot change status from" + current + " to " + newStatus);
        }
        rental.setStatus(newStatus);
        rentalRepository.save(rental);
    }

    // Business rule D3: Add licence category to chauffeur
    @Transactional
    public void addLicenceCategory(UUID chauffeurId, UUID categoryId) {
        Chauffeur chauffeur = chauffeurRepository.findById(chauffeurId).orElseThrow(() -> new RuntimeException("Chauffeur not found"));
        LicenceCategory category = licenceCategoryRepository.findById(categoryId).orElseThrow(() -> new RuntimeException("Licence category not found"));

        if (chauffeur.getLicenceCategories().contains(category)) {
            throw new IllegalStateException("The chauffeur already has that licence category");
        }
        chauffeur.getLicenceCategories().add(category);
        chauffeurRepository.save(chauffeur);
    }

    // Business rule D4: Move chauffeur to another vehicle
    @Transactional
    public void moveChauffeurVehicle(UUID chauffeurId, int fleetNumber) {
        Chauffeur chauffeur = chauffeurRepository.findById(chauffeurId).orElseThrow(() -> new RuntimeException("Chauffeur not found"));
        Vehicle vehicle = vehicleRepository.findByFleetNumber(fleetNumber);
        if (vehicle == null) throw new RuntimeException("Vehicle not found");
        if (chauffeurRepository.existsByVehicle(vehicle)) {
            throw new IllegalStateException("That vehicle is taken by another chauffeur");
        }
        chauffeur.setVehicle(vehicle);
        chauffeurRepository.save(chauffeur);
    }

    // Part E1: Save rental charge with validation
    public RentalCharge saveRentalCharge(UUID rentalId, RentalCharge charge) {
        Rental rental = rentalRepository.findById(rentalId).orElseThrow(() -> new RuntimeException("Rental not found"));
        if (rental.getStatus() != RentalStatus.RETURNED) {
            throw new IllegalStateException("Rental charges are only for RETURNED rentals");
        }
        charge.setChargedDate(LocalDate.now());
        charge.setRental(rental);
        return rentalChargeRepository.save(charge);
    }


}
