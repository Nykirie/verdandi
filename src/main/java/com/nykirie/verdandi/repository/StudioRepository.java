package com.nykirie.verdandi.repository;

import com.nykirie.verdandi.entity.Studio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface StudioRepository extends JpaRepository<Studio, UUID> {

    boolean existsBySlug(String slug);

    Optional<Studio> findBySlug(String slug);

    boolean existsByOwnerId(UUID ownerId);

    Optional<Studio> findByOwnerId(UUID ownerId);


}
