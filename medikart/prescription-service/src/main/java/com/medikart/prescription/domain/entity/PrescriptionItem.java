package com.medikart.prescription.domain.entity;

import lombok.Data;

@Data
public class PrescriptionItem {
    private String medicineId;
    private String medicineName;
    private String dosage;
    private Integer quantity;
}
