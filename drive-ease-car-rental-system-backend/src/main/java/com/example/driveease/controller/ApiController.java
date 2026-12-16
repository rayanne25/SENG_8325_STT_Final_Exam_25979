package com.example.driveease.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.driveease.model.Chauffeur;
import com.example.driveease.model.Customer;
import com.example.driveease.model.LicenceCategory;
import com.example.driveease.model.Rental;
import com.example.driveease.model.RentalStatus;
import com.example.driveease.model.Vehicle;
import com.example.driveease.repository.ChauffeurRepository;
import com.example.driveease.repository.CustomerRepository;
import com.example.driveease.repository.LicenceCategoryRepository;
import com.example.driveease.repository.RentalChargeRepository;
import com.example.driveease.repository.RentalRepository;
import com.example.driveease.repository.VehicleRepository;
import com.example.driveease.service.ApiService;
import com.fasterxml.jackson.databind.ObjectMapper;



@RestController
@RequestMapping("/api")
public class ApiController {

    @Autowired private ApiService apiService;
    @Autowired private CustomerRepository customerRepository;
    @Autowired private VehicleRepository vehicleRepository;
    @Autowired private ChauffeurRepository chauffeurRepository;
    @Autowired private LicenceCategoryRepository licenceCategoryRepository;
    @Autowired private RentalRepository rentalRepository;
    @Autowired private RentalChargeRepository rentalChargeRepository;

    // A2 & Generic CRUD endpoints
    @PostMapping("/{path}/save")
    public ResponseEntity<String> saveEntity(@PathVariable String path, @RequestBody Object requestBody) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            Object entity = switch (path) {
                case "licence-categories" -> mapper.convertValue(requestBody, LicenceCategory.class);
                case "vehicles" -> mapper.convertValue(requestBody, Vehicle.class);
                case "chauffeurs" -> mapper.convertValue(requestBody, Chauffeur.class);
                case "customers" -> mapper.convertValue(requestBody, Customer.class);
                case "rentals" -> mapper.convertValue(requestBody, Rental.class);
                default -> null;
            };

            if (entity == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid path");
            }

            apiService.saveEntity(path, entity);
            String singular = path.substring(0, path.length() - 1);
            if (path.equals("licence-categories")) singular = "Licence category";
            return ResponseEntity.status(HttpStatus.CREATED).body(singular.substring(0,1).toUpperCase() + singular.substring(1) + " saved successfully");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PutMapping("/{path}/update/{id}")
    public ResponseEntity<String> updateEntity(@PathVariable String path, @PathVariable UUID id, @RequestBody Object requestBody) {
        Optional<?> existing = apiService.findEntity(path, id);
        if (existing.isEmpty()) {
            String singular = path.substring(0, path.length() - 1);
            if (path.equals("licence-categories")) singular = "licence category";
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(" The " + singular + " with that id does not exist");
        }
        try {
            ObjectMapper mapper = new ObjectMapper();
            Object entity = switch (path) {
                case "licence-categories" -> mapper.convertValue(requestBody, LicenceCategory.class);
                case "vehicles" -> mapper.convertValue(requestBody, Vehicle.class);
                case "chauffeurs" -> mapper.convertValue(requestBody, Chauffeur.class);
                case "customers" -> mapper.convertValue(requestBody, Customer.class);
                case "rentals" -> mapper.convertValue(requestBody, Rental.class);
                default -> null;
            };

            if (entity == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid path");
            }

            apiService.updateEntity(path, id, entity);
            String singular = path.substring(0, path.length() - 1);
            if (path.equals("licence-categories")) singular = "licence category";
            else singular = singular.substring(0,1).toUpperCase() + singular.substring(1);

            return ResponseEntity.ok(singular + " updated successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/{path}/all")
    public ResponseEntity<?> getAll(@PathVariable String path) {
        return ResponseEntity.ok(apiService.findAllEntity(path));
    }


    @GetMapping("/{path}/{id}")
    public ResponseEntity<?> getById(@PathVariable String path, @PathVariable UUID id) {
        Optional<?> entity = apiService.findEntity(path, id);
        if (entity.isEmpty()) {
            String singular = path.substring(0, path.length() - 1);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(" The " + singular + " with that id does not exist");
        }
        return ResponseEntity.ok(entity.get());
    }

    @DeleteMapping("/{path}/delete/{id}")
    public ResponseEntity<String> delete(@PathVariable String path, @PathVariable UUID id) {
        Optional<?> entity = apiService.findEntity(path, id);
        if (entity.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("The item with that id does not exist");
        }
        try {
            apiService.deleteEntity(path, id);
            return ResponseEntity.ok("Deleted successfully");
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Cannot delete: record is linked to other active date.");
        }
    }

    // Part B: Derived Queries
    @GetMapping("/customers/by-last-name")
    public ResponseEntity<List<Customer>> getCustomersByLastName(@RequestParam String lastName) {
        return ResponseEntity.ok(customerRepository.findByLastNameIgnoreCaseOrderByFirstNameAsc(lastName));
    }

    @GetMapping("/rentals/by-status")
    public ResponseEntity<List<Rental>> getRentalsByStatus(@RequestParam RentalStatus status) {
        return ResponseEntity.ok(rentalRepository.findByStatusOrderByPickupDateAsc(status));
    }

    @GetMapping("/rentals/between")
    public ResponseEntity<List<Rental>> getRentalsBetween(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(rentalRepository.findByPickupDateBetweenOrderByPickupDateAsc(start, end));
    }

    @GetMapping("/rentals/page")
    public ResponseEntity<Page<Rental>> getRentalsPaged(
        @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "5") int size, @RequestParam(defaultValue = "pickupDate,desc") String[] sort) {

            String sortField = sort[0];
            Sort.Direction direction = (sort.length > 1 && sort[1].equalsIgnoreCase("asc")) ? Sort.Direction.ASC : Sort.Direction.DESC;

            Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortField));
            Page<Rental> rentalPage = rentalRepository.findAll(pageable);

            return ResponseEntity.ok(rentalPage);
    }

    // Part C: JPQL Queries
    @GetMapping("/chauffeurs/by-licence-category")
    public ResponseEntity<List<Chauffeur>> getChauffeursByCategory(@RequestParam String name) {
        return ResponseEntity.ok(chauffeurRepository.findChauffeursByLicenceCategoryName(name));
    }

    @GetMapping("/vehicles/free")
    public ResponseEntity<List<Vehicle>> getFreeVehicles() {
        return ResponseEntity.ok(vehicleRepository.findFreeVehicles());
    }

    @GetMapping("/licence-categories/unused")
    public ResponseEntity<List<LicenceCategory>> getUnusedCategories() {
        return ResponseEntity.ok(licenceCategoryRepository.findUnusedLicenceCategories());
    }

    @GetMapping("/customers/of-chauffeur/{chauffeurId}")
    public ResponseEntity<?> getCustomersOfChauffeur(@PathVariable UUID chauffeurId) {
        if (!chauffeurRepository.existsById(chauffeurId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("The chauffeur with that id does not exist");
        }
        return ResponseEntity.ok(customerRepository.findCustomersByChauffeurId(chauffeurId));
    }

    // Part D: Business Rules
    @PatchMapping("/rentals/{id}/status")
    public ResponseEntity<String> updateStatus(@PathVariable UUID id, @RequestParam RentalStatus status) {
        if (!rentalRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("The rental with that id does not exist");
        }
        try {
            apiService.updateRentalStatus(id, status);
            return ResponseEntity.ok("Rental status updated successfully");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PutMapping("/chauffeurs/{chauffeurId}/licence-categories/{licenceCategoryId}")
    public ResponseEntity<String> addLicenceToChauffeur(@PathVariable UUID chauffeurId, @PathVariable UUID licenceCategoryId) {
        if (!chauffeurRepository.existsById(chauffeurId) || !licenceCategoryRepository.existsById(licenceCategoryId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("The chauffeur or licence category does not exist");
        }
        try {
            apiService.addLicenceCategory(chauffeurId, licenceCategoryId);
            return ResponseEntity.ok("Licence category added to the chauffeur");
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }

    @PatchMapping("/chauffeurs/{chauffeurId}/vehicle")
    public ResponseEntity<String> moveChauffeurVehicle(@PathVariable UUID chauffeurId, @RequestParam int fleetNumber) {
        if (!chauffeurRepository.existsById(chauffeurId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("The chauffeur with that id does not exist");
        }
        if (vehicleRepository.findByFleetNumber(fleetNumber) == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("The vehicle with that fleetNumber does not exist");
        }
        try {
            apiService.moveChauffeurVehicle(chauffeurId, fleetNumber);
            return ResponseEntity.ok("Vehicle changed successfully");
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }


    // Part F: Reports & Bulk Updates
    @GetMapping("/rentals/stats/by-status")
    public ResponseEntity<List<Object[]>> getRentalStats() {
        return ResponseEntity.ok(rentalRepository.countRentalsPerStatus());
    }

    @PatchMapping("/rentals/cancel-day")
    public ResponseEntity<String> cancelChauffeurDay(@RequestParam UUID chauffeurId, @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        int count = rentalRepository.cancelChauffeurRentalsForDay(chauffeurId, date);
        return ResponseEntity.ok(count + " rentals cancelled");
    }



}
