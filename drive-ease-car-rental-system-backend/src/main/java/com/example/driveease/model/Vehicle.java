package com.example.driveease.model;

import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "vehicle")
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    private int fleetNumber;
    private String name;

    public Vehicle() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public int getFleetNumber() { return fleetNumber; }
    public void setFleetNumber(int fleetNumber) { this.fleetNumber = fleetNumber; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

}
