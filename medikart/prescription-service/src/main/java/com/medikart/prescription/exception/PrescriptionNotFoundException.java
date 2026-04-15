package com.medikart.prescription.exception;

public class PrescriptionNotFoundException extends RuntimeException {

    public PrescriptionNotFoundException(String prescriptionId) {
        super("Prescription not found: " + prescriptionId);
    }
}
