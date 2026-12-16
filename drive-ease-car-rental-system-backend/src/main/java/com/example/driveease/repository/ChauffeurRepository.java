package com.example.driveease.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.driveease.model.Chauffeur;
import com.example.driveease.model.Vehicle;

public interface ChauffeurRepository extends JpaRepository<Chauffeur, UUID> {

    //C1: JPQL JOIN with LOWER
    @Query("SELECT c FROM Chauffeur c JOIN c.licenceCategories l WHERE LOWER(l.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Chauffeur> findChauffeursByLicenceCategoryName(@Param("name") String name);

    //D4: Derived query
    boolean existsByVehicle(Vehicle vehicle);

}
