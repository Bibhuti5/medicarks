package com.medikart.prescription.exception;

public class InvalidPrescriptionStateException extends RuntimeException {

    public InvalidPrescriptionStateException(String message) {
        super(message);
    }
}
