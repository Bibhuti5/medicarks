package com.medikart.prescription.dto.response;

import com.medikart.prescription.domain.entity.Prescription;
import com.medikart.prescription.domain.enums.PrescriptionStatus;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class PrescriptionSummaryResponse {

    private String id;
    private String originalFileName;
    private PrescriptionStatus status;
    private boolean consumed;
    private Instant uploadedAt;
    private Instant validUntil;

    public static PrescriptionSummaryResponse from(Prescription p) {
        return PrescriptionSummaryResponse.builder()
                .id(p.getId())
                .originalFileName(p.getOriginalFileName())
                .status(p.getStatus())
                .consumed(p.isConsumed())
                .uploadedAt(p.getUploadedAt())
                .validUntil(p.getValidUntil())
                .build();
    }
}
