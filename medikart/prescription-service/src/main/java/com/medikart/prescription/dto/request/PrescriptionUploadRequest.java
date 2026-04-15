package com.medikart.prescription.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PrescriptionUploadRequest {

    @NotBlank(message = "Doctor name must not be blank")
    private String doctorName;

    @NotBlank(message = "Doctor registration number must not be blank")
    private String doctorRegistrationNumber;

    /** Optional notes from the customer */
    private String customerNotes;
}
