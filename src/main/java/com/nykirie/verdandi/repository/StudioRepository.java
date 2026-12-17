package com.nykirie.verdandi.repository;

import com.nykirie.verdandi.entity.Studio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface StudioRepository extends JpaRepository<Studio, UUID> {

    boolean existsBySlug(String slug);

    List<Studio> findAllByOwnerId(UUID ownerId);

}
