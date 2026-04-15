package com.medikart.prescription.repository;

import com.medikart.prescription.domain.entity.Prescription;
import com.medikart.prescription.domain.enums.PrescriptionStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface PrescriptionRepository extends MongoRepository<Prescription, String> {

    List<Prescription> findByCustomerId(String customerId);

    List<Prescription> findByCustomerIdAndStatus(String customerId, PrescriptionStatus status);

    /**
     * Used by order-service validation call.
     * Checks that the prescription is APPROVED, not consumed, and not expired.
     */
    Optional<Prescription> findByIdAndCustomerIdAndStatusAndConsumedFalseAndValidUntilAfter(
            String id,
            String customerId,
            PrescriptionStatus status,
            Instant now
    );
}
