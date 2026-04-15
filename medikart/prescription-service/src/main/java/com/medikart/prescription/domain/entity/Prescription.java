package com.medikart.prescription.domain.entity;

import com.medikart.prescription.domain.enums.PrescriptionStatus;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Data
@Document(collection = "prescriptions")
public class Prescription {

    @Id
    private String id;

    /** Owner of the prescription */
    private String customerId;

    /** S3 object key — never the URL */
    private String s3Key;

    private String originalFileName;
    private String mimeType;

    /** Lifecycle status */
    private PrescriptionStatus status;

    /** Populated on pharmacist review */
    private String pharmacistId;
    private String pharmacistLicenseNumber;

    /** Populated when REJECTED */
    private String rejectionReason;

    /** Populated when APPROVED */
    private Instant validFrom;
    private Instant validUntil;

    /** Medicines the pharmacist explicitly approved */
    private List<PrescriptionItem> approvedItems;

    /**
     * Set to true once this prescription has been linked to a fulfilled order.
     * Prevents re-use (QA fix F-001).
     */
    private boolean consumed;

    private Instant uploadedAt;
    private Instant reviewedAt;
    private Instant createdAt;
    private Instant updatedAt;
}
