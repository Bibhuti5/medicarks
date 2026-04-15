package com.medikart.prescription.domain.events;

import com.medikart.prescription.domain.entity.PrescriptionItem;
import lombok.Data;

import java.time.Instant;
import java.util.List;

@Data
public class PharmacistDecisionEvent {

    /** Unique event ID — used for idempotency (QA fix F-004) */
    private String eventId;

    private String prescriptionId;
    private boolean approved;

    private String pharmacistId;
    private String pharmacistLicenseNumber;

    /** Mandatory when approved = false (QA fix F-002) */
    private String rejectionReason;

    /** Populated only when approved = true */
    private Instant validFrom;
    private Instant validUntil;

    /** Medicines the pharmacist explicitly approved */
    private List<PrescriptionItem> approvedItems;

    private Instant timestamp;
}
