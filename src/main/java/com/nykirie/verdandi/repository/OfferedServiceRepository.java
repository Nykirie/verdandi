package com.nykirie.verdandi.repository;

import com.nykirie.verdandi.entity.OfferedService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OfferedServiceRepository extends JpaRepository<OfferedService, UUID> {
    @Query("select coalesce(max(s.sortOrder), 0) from OfferedService s where s.studioId = :studioId")
    int findMaxSortOrder(UUID studioId);

    List<OfferedService> findAllByStudioIdOrderBySortOrder(UUID studioId);

    Optional<OfferedService> findByIdAndStudioId(UUID id, UUID studioId);
}
