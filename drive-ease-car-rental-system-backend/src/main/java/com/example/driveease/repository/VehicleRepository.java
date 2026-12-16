package com.example.driveease.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.example.driveease.model.Vehicle;


public interface VehicleRepository extends JpaRepository<Vehicle, UUID>{

    //D4: Derived query
    Vehicle findByFleetNumber(int fleetNumber);

    //C2: JPQL subquery
    @Query("SELECT v FROM Vehicle v WHERE NOT EXISTS (SELECT c FROM Chauffeur c WHERE c.vehicle = v) ORDER BY v.fleetNumber ASC")
    List<Vehicle> findFreeVehicles();

}
