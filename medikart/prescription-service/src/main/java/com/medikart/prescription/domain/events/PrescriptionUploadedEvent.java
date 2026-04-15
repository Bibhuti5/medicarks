package com.medikart.prescription.domain.events;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class PrescriptionUploadedEvent {
    private String eventId;
    private String prescriptionId;
    private String customerId;
    private String s3Key;
    private Instant timestamp;
}
