package com.medikart.prescription.dto.response;

import com.medikart.prescription.domain.entity.Prescription;
import com.medikart.prescription.domain.entity.PrescriptionItem;
import com.medikart.prescription.domain.enums.PrescriptionStatus;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.List;

@Data
@Builder
public class PrescriptionResponse {

    private String id;
    private String customerId;
    private String originalFileName;
    private String mimeType;
    private PrescriptionStatus status;

    private String pharmacistId;
    private String pharmacistLicenseNumber;
    private String rejectionReason;

    private Instant validFrom;
    private Instant validUntil;

    private List<PrescriptionItem> approvedItems;
    private boolean consumed;

    private Instant uploadedAt;
    private Instant reviewedAt;

    public static PrescriptionResponse from(Prescription p) {
        return PrescriptionResponse.builder()
                .id(p.getId())
                .customerId(p.getCustomerId())
                .originalFileName(p.getOriginalFileName())
                .mimeType(p.getMimeType())
                .status(p.getStatus())
                .pharmacistId(p.getPharmacistId())
                .pharmacistLicenseNumber(p.getPharmacistLicenseNumber())
                .rejectionReason(p.getRejectionReason())
                .validFrom(p.getValidFrom())
                .validUntil(p.getValidUntil())
                .approvedItems(p.getApprovedItems())
                .consumed(p.isConsumed())
                .uploadedAt(p.getUploadedAt())
                .reviewedAt(p.getReviewedAt())
                .build();
    }
}
