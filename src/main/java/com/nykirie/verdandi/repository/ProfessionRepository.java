package com.nykirie.verdandi.repository;

import com.nykirie.verdandi.entity.Profession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProfessionRepository extends JpaRepository<Profession, UUID> {

    List<Profession> findAllByActiveTrueOrderBySortOrder();

    Optional<Profession> findByCode(String code);
}
