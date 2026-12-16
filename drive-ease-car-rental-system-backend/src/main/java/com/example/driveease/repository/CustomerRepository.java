package com.example.driveease.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.driveease.model.Customer;


public interface CustomerRepository extends JpaRepository<Customer, UUID>{

    // B1: Derived query
    List<Customer> findByLastNameIgnoreCaseOrderByFirstNameAsc(String lastName);

    // C4: JPQL query
    @Query("SELECT DISTINCT r.customer FROM Rental r WHERE r.chauffeur.id = :chauffeurId")
    List<Customer> findCustomersByChauffeurId(@Param("chauffeurId") UUID chauffeurId);


}
