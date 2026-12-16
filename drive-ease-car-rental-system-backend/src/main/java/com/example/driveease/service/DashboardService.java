package com.example.driveease.service;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.driveease.repository.ChauffeurRepository;
import com.example.driveease.repository.CustomerRepository;
import com.example.driveease.repository.RentalChargeRepository;
import com.example.driveease.repository.RentalRepository;
import com.example.driveease.repository.VehicleRepository;

@Service
public class DashboardService {

    @Autowired private CustomerRepository customerRepository;
    @Autowired private ChauffeurRepository chauffeurRepository;
    @Autowired private VehicleRepository vehicleRepository;
    @Autowired private RentalRepository rentalRepository;
    @Autowired private RentalChargeRepository rentalChargeRepository;

    public Map<String, Long> getDashboardSummary() {
        Map<String, Long> summary = new LinkedHashMap<>();

        summary.put("customers", customerRepository.count());
        summary.put("chauffeurs", chauffeurRepository.count());

        // Reutilisation of C2 free vehicles query or count from vehicle repository
        long freeVehiclesCount = vehicleRepository.findFreeVehicles().size();
        summary.put("freeVehicles", freeVehiclesCount);

        // Rentals today (derived query or count matching pickup date)
        LocalDate today = LocalDate.now();
        long rentalsToday = rentalRepository.findByPickupDateBetweenOrderByPickupDateAsc(today, today).size();
        summary.put("rentalsToday", rentalsToday);

        // Reserved rentals count
        long reservedCount = rentalRepository.findAll().stream().filter(r -> r.getStatus() != null && r.getStatus().name().equals("RESERVED")).count();
        summary.put("reserved", reservedCount);
        summary.put("charges", rentalChargeRepository.count());

        return summary;
    }
}
