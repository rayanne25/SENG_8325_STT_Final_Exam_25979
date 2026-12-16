package com.example.driveease.model;


import java.util.List;
import java.util.UUID;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;

@Entity
@Table(name = "licence_category")
public class LicenceCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    private String name;

    @ManyToMany(mappedBy = "licenceCategories")
    @JsonIgnore
    private List<Chauffeur> chauffeurs;

    public LicenceCategory() {}

    public UUID getId() { return id;}
    public void setId(UUID id) { this.id = id;}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public List<Chauffeur> getChauffeurs() { return chauffeurs; }
    public void setChauffeurs(List<Chauffeur> chauffeurs) { this.chauffeurs = chauffeurs; }


}