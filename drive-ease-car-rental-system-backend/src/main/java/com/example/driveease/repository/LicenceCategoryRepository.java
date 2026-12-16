package com.example.driveease.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.example.driveease.model.LicenceCategory;

public interface LicenceCategoryRepository extends JpaRepository<LicenceCategory, UUID>{

    //C3: JPQL IS EMPTY
    @Query("SELECT lc FROM LicenceCategory lc WHERE lc.chauffeurs IS EMPTY")
    List<LicenceCategory> findUnusedLicenceCategories();
}
