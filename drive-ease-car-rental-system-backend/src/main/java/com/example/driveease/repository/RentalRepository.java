package com.example.driveease.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.example.driveease.model.Rental;
import com.example.driveease.model.RentalStatus;


public interface RentalRepository extends JpaRepository<Rental, UUID> {

    //B2: Derived query
    List<Rental> findByStatusOrderByPickupDateAsc(RentalStatus status);

    //B3: Derived query
    List<Rental> findByPickupDateBetweenOrderByPickupDateAsc(LocalDate start, LocalDate end);

    //D1: Derived query for booking conflict check
    boolean existsByChauffeurIdAndPickupDateAndStatusNot(UUID chauffeurId, LocalDate pickupDate, RentalStatus status);

    //F1: JPQL GROUP BY
    @Query("SELECT r.status, COUNT(r) FROM Rental r GROUP BY r.status")
    List<Object[]> countRentalsPerStatus();

    //F2: JPQL Modifying update
    @Modifying
    @Transactional
    @Query("UPDATE Rental r SET r.status = 'CANCELLED' WHERE r.chauffeur.id = :chauffeurId AND r.pickupDate = :date AND r.status <> 'RETURNED'") int cancelChauffeurRentalsForDay(@Param("chauffeurId") UUID chauffeurId, @Param("date") LocalDate date);

}
