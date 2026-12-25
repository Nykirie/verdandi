package com.nykirie.verdandi.repository;

import com.nykirie.verdandi.entity.ServiceCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ServiceCategoryRepository extends JpaRepository<ServiceCategory, UUID> {
    @Query("select coalesce(max(c.sortOrder), 0) from ServiceCategory c where c.studioId = :studioId")
    int findMaxSortOrder(UUID studioId);

    List<ServiceCategory> findAllByStudioIdOrderBySortOrder(UUID studioId);

    Optional<ServiceCategory> findByIdAndStudioId(UUID id, UUID studioId);

    Optional<ServiceCategory> findByStudioIdAndNameIgnoreCase(UUID studioId, String name);
}
