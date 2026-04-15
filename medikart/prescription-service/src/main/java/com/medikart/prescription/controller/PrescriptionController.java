package com.medikart.prescription.controller;

import com.medikart.prescription.dto.request.PrescriptionUploadRequest;
import com.medikart.prescription.dto.response.PrescriptionResponse;
import com.medikart.prescription.dto.response.PrescriptionSummaryResponse;
import com.medikart.prescription.service.PrescriptionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/prescriptions")
@RequiredArgsConstructor
public class PrescriptionController {

    private final PrescriptionService prescriptionService;

    /**
     * POST /api/v1/prescriptions
     * Upload a new prescription document.
     * Requires: ROLE_CUSTOMER
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PrescriptionResponse> uploadPrescription(
            @RequestPart("file") MultipartFile file,
            @RequestPart("metadata") @Valid PrescriptionUploadRequest request,
            @AuthenticationPrincipal Jwt jwt) {

        String customerId = jwt.getSubject();
        PrescriptionResponse response = prescriptionService.uploadPrescription(customerId, file, request);
        return ResponseEntity.status(201).body(response);
    }

    /**
     * GET /api/v1/prescriptions
     * List all prescriptions for the authenticated customer.
     * Requires: ROLE_CUSTOMER
     */
    @GetMapping
    public ResponseEntity<List<PrescriptionSummaryResponse>> listMyPrescriptions(
            @AuthenticationPrincipal Jwt jwt) {

        String customerId = jwt.getSubject();
        return ResponseEntity.ok(prescriptionService.listByCustomer(customerId));
    }

    /**
     * GET /api/v1/prescriptions/{prescriptionId}
     * Get full details of a single prescription.
     * Requires: ROLE_CUSTOMER (own record), ROLE_PHARMACIST, or ROLE_ADMIN
     */
    @GetMapping("/{prescriptionId}")
    public ResponseEntity<PrescriptionResponse> getPrescription(
            @PathVariable String prescriptionId,
            @AuthenticationPrincipal Jwt jwt) {

        String customerId = jwt.getSubject();
        List<String> roles = jwt.getClaimAsStringList("roles");
        return ResponseEntity.ok(prescriptionService.getById(prescriptionId, customerId, roles));
    }

    /**
     * GET /api/v1/prescriptions/{prescriptionId}/download-url
     * Get a pre-signed S3 URL (15 min expiry) to view the prescription document.
     * Requires: ROLE_CUSTOMER (own), ROLE_PHARMACIST
     */
    @GetMapping("/{prescriptionId}/download-url")
    public ResponseEntity<String> getDownloadUrl(
            @PathVariable String prescriptionId,
            @AuthenticationPrincipal Jwt jwt) {

        String customerId = jwt.getSubject();
        List<String> roles = jwt.getClaimAsStringList("roles");
        String presignedUrl = prescriptionService.generatePresignedUrl(prescriptionId, customerId, roles);
        return ResponseEntity.ok(presignedUrl);
    }

    /**
     * GET /api/v1/prescriptions/{prescriptionId}/validate
     * Called internally by order-service to confirm prescription is valid for order linkage.
     * QA Fix F-003: accepts optional list of medicineIds to validate coverage.
     * Requires: ROLE_SERVICE (internal service-to-service JWT)
     */
    @GetMapping("/{prescriptionId}/validate")
    public ResponseEntity<Boolean> validateForOrder(
            @PathVariable String prescriptionId,
            @RequestParam String customerId,
            @RequestParam(required = false) List<String> medicineIds) {

        boolean valid = prescriptionService.isValidForOrder(prescriptionId, customerId, medicineIds);
        return ResponseEntity.ok(valid);
    }
}
