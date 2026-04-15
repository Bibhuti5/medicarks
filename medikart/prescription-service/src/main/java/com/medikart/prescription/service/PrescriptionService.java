package com.medikart.prescription.service;

import com.medikart.prescription.domain.entity.Prescription;
import com.medikart.prescription.domain.entity.PrescriptionItem;
import com.medikart.prescription.domain.enums.PrescriptionStatus;
import com.medikart.prescription.domain.events.PrescriptionUploadedEvent;
import com.medikart.prescription.dto.request.PrescriptionUploadRequest;
import com.medikart.prescription.dto.response.PrescriptionResponse;
import com.medikart.prescription.dto.response.PrescriptionSummaryResponse;
import com.medikart.prescription.exception.InvalidPrescriptionStateException;
import com.medikart.prescription.exception.PrescriptionNotFoundException;
import com.medikart.prescription.kafka.producer.PrescriptionEventProducer;
import com.medikart.prescription.repository.PrescriptionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PrescriptionService {

    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
            "image/jpeg", "image/png", "application/pdf"
    );
    private static final long MAX_FILE_SIZE_BYTES = 10L * 1024 * 1024; // 10 MB

    private final PrescriptionRepository prescriptionRepository;
    private final S3UploadService s3UploadService;
    private final PrescriptionEventProducer eventProducer;

    // -------------------------------------------------------------------------
    // Upload
    // -------------------------------------------------------------------------

    /**
     * Uploads a prescription.
     * QA Fix F-006: MongoDB record is saved first with UPLOAD_PENDING,
     * then S3 upload is attempted, then status is updated to PENDING.
     */
    public PrescriptionResponse uploadPrescription(String customerId, MultipartFile file,
                                                    PrescriptionUploadRequest request) {
        validateFile(file);

        String s3Key = "prescriptions/" + customerId + "/" + UUID.randomUUID() + "-" + file.getOriginalFilename();

        // Step 1 — persist with UPLOAD_PENDING so we don't lose the record if S3 fails
        Prescription prescription = new Prescription();
        prescription.setCustomerId(customerId);
        prescription.setS3Key(s3Key);
        prescription.setOriginalFileName(file.getOriginalFilename());
        prescription.setMimeType(file.getContentType());
        prescription.setStatus(PrescriptionStatus.UPLOAD_PENDING);
        prescription.setConsumed(false);
        prescription.setUploadedAt(Instant.now());
        prescription.setCreatedAt(Instant.now());
        prescription.setUpdatedAt(Instant.now());

        Prescription saved = prescriptionRepository.save(prescription);

        // Step 2 — attempt S3 upload
        try {
            s3UploadService.upload(s3Key, file);
        } catch (Exception e) {
            saved.setStatus(PrescriptionStatus.UPLOAD_FAILED);
            saved.setUpdatedAt(Instant.now());
            prescriptionRepository.save(saved);
            log.error("[UPLOAD] S3 upload failed for prescriptionId={}", saved.getId());
            throw new RuntimeException("Prescription file upload failed. Please retry.", e);
        }

        // Step 3 — mark PENDING and publish Kafka event
        saved.setStatus(PrescriptionStatus.PENDING);
        saved.setUpdatedAt(Instant.now());
        Prescription updated = prescriptionRepository.save(saved);

        eventProducer.publishPrescriptionUploaded(PrescriptionUploadedEvent.builder()
                .eventId(UUID.randomUUID().toString())
                .prescriptionId(updated.getId())
                .customerId(customerId)
                .s3Key(s3Key)
                .timestamp(Instant.now())
                .build());

        log.info("[UPLOAD] Prescription uploaded successfully: prescriptionId={} customerId={}", updated.getId(), customerId);
        return PrescriptionResponse.from(updated);
    }

    // -------------------------------------------------------------------------
    // Queries
    // -------------------------------------------------------------------------

    public List<PrescriptionSummaryResponse> listByCustomer(String customerId) {
        return prescriptionRepository.findByCustomerId(customerId)
                .stream()
                .map(PrescriptionSummaryResponse::from)
                .collect(Collectors.toList());
    }

    public PrescriptionResponse getById(String prescriptionId, String customerId, List<String> roles) {
        Prescription p = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new PrescriptionNotFoundException(prescriptionId));

        boolean isPrivileged = roles.contains("ROLE_PHARMACIST") || roles.contains("ROLE_ADMIN");
        if (!isPrivileged && !p.getCustomerId().equals(customerId)) {
            // Mask existence to prevent enumeration attacks
            throw new PrescriptionNotFoundException(prescriptionId);
        }
        return PrescriptionResponse.from(p);
    }

    public String generatePresignedUrl(String prescriptionId, String customerId, List<String> roles) {
        Prescription p = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new PrescriptionNotFoundException(prescriptionId));

        boolean isPrivileged = roles.contains("ROLE_PHARMACIST") || roles.contains("ROLE_ADMIN");
        if (!isPrivileged && !p.getCustomerId().equals(customerId)) {
            throw new PrescriptionNotFoundException(prescriptionId);
        }
        return s3UploadService.generatePresignedUrl(p.getS3Key());
    }

    // -------------------------------------------------------------------------
    // Validation (called by order-service) — QA Fix F-003
    // -------------------------------------------------------------------------

    /**
     * Validates a prescription for use in an order.
     * If medicineIds are supplied, each must be present in approvedItems.
     */
    public boolean isValidForOrder(String prescriptionId, String customerId, List<String> medicineIds) {
        Prescription p = prescriptionRepository
                .findByIdAndCustomerIdAndStatusAndConsumedFalseAndValidUntilAfter(
                        prescriptionId, customerId, PrescriptionStatus.APPROVED, Instant.now())
                .orElse(null);

        if (p == null) return false;

        // QA Fix F-003: verify ordered medicines are all on the approved list
        if (medicineIds != null && !medicineIds.isEmpty()) {
            Set<String> approvedIds = p.getApprovedItems() == null ? Set.of() :
                    p.getApprovedItems().stream()
                            .map(PrescriptionItem::getMedicineId)
                            .collect(Collectors.toSet());

            boolean allApproved = approvedIds.containsAll(medicineIds);
            if (!allApproved) {
                log.warn("[VALIDATE] Prescription {} does not cover all requested medicineIds={}", prescriptionId, medicineIds);
                return false;
            }
        }
        return true;
    }

    // -------------------------------------------------------------------------
    // Pharmacist decision (called by consumer)
    // -------------------------------------------------------------------------

    /**
     * Applies a pharmacist approval or rejection to a prescription.
     * QA Fix F-002: rejection reason is mandatory for rejections.
     */
    public void applyPharmacistDecision(String prescriptionId, boolean approved,
                                         String pharmacistId, String licenseNumber,
                                         String rejectionReason, Instant validFrom,
                                         Instant validUntil, List<PrescriptionItem> approvedItems) {

        Prescription p = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new PrescriptionNotFoundException(prescriptionId));

        if (p.getStatus() != PrescriptionStatus.PENDING) {
            throw new InvalidPrescriptionStateException(
                    "Prescription " + prescriptionId + " is not in PENDING state. Current state: " + p.getStatus());
        }

        // QA Fix F-002: enforce non-blank rejection reason
        if (!approved && (rejectionReason == null || rejectionReason.isBlank())) {
            throw new InvalidPrescriptionStateException(
                    "Rejection reason is mandatory when rejecting a prescription.");
        }

        p.setPharmacistId(pharmacistId);
        p.setPharmacistLicenseNumber(licenseNumber);
        p.setReviewedAt(Instant.now());
        p.setUpdatedAt(Instant.now());

        if (approved) {
            p.setStatus(PrescriptionStatus.APPROVED);
            p.setValidFrom(validFrom);
            p.setValidUntil(validUntil);
            p.setApprovedItems(approvedItems);
        } else {
            p.setStatus(PrescriptionStatus.REJECTED);
            p.setRejectionReason(rejectionReason);
        }

        prescriptionRepository.save(p);
        log.info("[DECISION] Prescription {} marked as {} by pharmacist {}", prescriptionId,
                p.getStatus(), pharmacistId);
    }

    // -------------------------------------------------------------------------
    // Order fulfillment — QA Fix F-001: mark consumed
    // -------------------------------------------------------------------------

    /**
     * Marks a prescription as consumed after an order is successfully paid.
     * Prevents prescription re-use across multiple orders.
     */
    public void markAsConsumed(String prescriptionId) {
        if (prescriptionId == null || prescriptionId.isBlank()) return;

        prescriptionRepository.findById(prescriptionId).ifPresent(p -> {
            if (!p.isConsumed()) {
                p.setConsumed(true);
                p.setUpdatedAt(Instant.now());
                prescriptionRepository.save(p);
                log.info("[CONSUME] Prescription {} marked as consumed.", prescriptionId);
            }
        });
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Prescription file must not be empty.");
        }
        if (!ALLOWED_MIME_TYPES.contains(file.getContentType())) {
            throw new IllegalArgumentException(
                    "Invalid file type. Allowed: JPEG, PNG, PDF. Received: " + file.getContentType());
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new IllegalArgumentException("File size exceeds the 10 MB limit.");
        }
    }
}
