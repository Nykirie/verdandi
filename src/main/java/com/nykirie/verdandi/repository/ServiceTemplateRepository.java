package com.nykirie.verdandi.repository;

import com.nykirie.verdandi.entity.ServiceTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ServiceTemplateRepository extends JpaRepository<ServiceTemplate, UUID> {
    List<ServiceTemplate> findAllByProfessionIdOrderBySortOrder(UUID professionId);
}
