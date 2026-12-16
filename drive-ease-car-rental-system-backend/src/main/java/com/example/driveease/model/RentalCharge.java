package com.example.driveease.model;


import java.time.LocalDate;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "rental_charge")
public class RentalCharge {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    private String chargeName;
    private String remarks;
    private int amount;
    private LocalDate chargedDate;

    @ManyToOne
    @JoinColumn(name = "rental_id")
    private Rental rental;

    public RentalCharge() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public LocalDate getChargedDate() { return chargedDate; }
    public void setChargedDate(LocalDate chargedDate) { this.chargedDate = chargedDate; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public int getAmount() { return amount; }
    public void setAmount(int amount) { this.amount = amount; }

    public String ChargeName() { return chargeName; }
    public void setChargeName(String chargeName) { this.chargeName = chargeName ; }

    public Rental getRental() { return rental; }
    public void setRental(Rental rental) { this.rental = rental; }
}
