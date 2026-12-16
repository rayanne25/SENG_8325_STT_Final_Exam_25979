package com.example.driveease.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.driveease.model.RentalCharge;

public interface RentalChargeRepository extends JpaRepository<RentalCharge, UUID> {

    //E2: JPQL navigation and ordering
    @Query("SELECT rc FROM RentalCharge rc WHERE rc.rental.customer.licenceNumber = :licenceNumber ORDER BY rc.chargedDate DESC")
    List<RentalCharge> findByCustomerLicenceNumber(@Param("licenceNumber") String licenceNumber);

    //E3: Derived protection check
    boolean existsByRentalId(UUID rentalId);

}
