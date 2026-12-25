package com.nykirie.verdandi.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.nykirie.verdandi.dto.ReorderCategoriesRequest;
import com.nykirie.verdandi.dto.ServiceCategoryRequest;
import com.nykirie.verdandi.dto.ServiceCategoryResponse;
import com.nykirie.verdandi.dto.VisibilityRequest;
import com.nykirie.verdandi.security.AppUserPrincipal;
import com.nykirie.verdandi.service.CategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@Tag(name = "Categories", description = "Groups of services")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/service-categories")
public class ServiceCategoryController {

    private final CategoryService categoryService;

    @Operation(summary = "List the categories")
    @GetMapping
    public ResponseEntity<List<ServiceCategoryResponse>> getCategories(
        @AuthenticationPrincipal AppUserPrincipal principal) {
        return ResponseEntity.ok(categoryService.getCategories(principal.getId()));
    }

    @Operation(summary = "Add a category")
    @PostMapping
    public ResponseEntity<ServiceCategoryResponse> addCategory(@AuthenticationPrincipal AppUserPrincipal principal,
                                                               @Valid @RequestBody ServiceCategoryRequest request) {
        ServiceCategoryResponse response = categoryService.addCategory(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @Operation(summary = "Reorder the categories")
    @PutMapping("/order")
    public ResponseEntity<Void> reorderCategories(@AuthenticationPrincipal AppUserPrincipal principal,
                                                  @Valid @RequestBody ReorderCategoriesRequest request) {
        categoryService.reorderCategories(principal.getId(), request);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Rename a category")
    @PutMapping("/{id}")
    public ResponseEntity<ServiceCategoryResponse> renameCategory(
        @AuthenticationPrincipal AppUserPrincipal principal,
        @PathVariable UUID id,
        @Valid @RequestBody ServiceCategoryRequest request) {
        return ResponseEntity.ok(categoryService.renameCategory(principal.getId(), id, request));
    }

    @Operation(summary = "Show or hide a category")
    @PutMapping("/{id}/visibility")
    public ResponseEntity<Void> setCategoryVisibility(@AuthenticationPrincipal AppUserPrincipal principal,
        @PathVariable UUID id,
        @Valid @RequestBody VisibilityRequest request) {
        categoryService.setCategoryVisibility(principal.getId(), id, request);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Remove a category")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removeCategory(@AuthenticationPrincipal AppUserPrincipal principal,
                                               @PathVariable UUID id) {
        categoryService.removeCategory(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
