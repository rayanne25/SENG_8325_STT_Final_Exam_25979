package com.example.driveease.model;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

@Entity
@Table(name = "rental")
public class Rental {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;


    private LocalDate pickupDate;

    @Enumerated(EnumType.STRING)
    private RentalStatus status;

    private int days;
    private String destination;

    @ManyToOne
    @JoinColumn(name = "customer_id")
    private Customer customer;

    @ManyToOne
    @JoinColumn(name = "chauffeur_id")
    private Chauffeur chauffeur;

    @OneToMany(mappedBy = "rental")
    @JsonIgnore
    private List<RentalCharge> rentalCharges;

    public Rental() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public LocalDate getPickupDate() { return pickupDate; }
    public void setPickupDate(LocalDate pickupDate) { this.pickupDate = pickupDate; }

    public LocalDate getParsedPickupDate() {
        return pickupDate;
    }

    public void setPickupDate(String pickupDateStr) {
        this.pickupDate = pickupDateStr != null ? LocalDate.parse(pickupDateStr) : null;
    }

    public RentalStatus getStatus() { return status; }
    public void setStatus(RentalStatus status) { this.status = status; }


    public int getDays() { return days; }
    public void setDays(int days) { this.days = days; }

    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination ; }

    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }

    public Chauffeur getChauffeur() { return chauffeur; }
    public void setChauffeur(Chauffeur chauffeur) { this.chauffeur = chauffeur; }

    public List<RentalCharge> getRentalCharges() { return rentalCharges;}
    public void setRentalCharges(List<RentalCharge> rentalCharges) { this.rentalCharges = rentalCharges; }

}
