package com.medikart.prescription.domain.events;

import lombok.Data;

import java.time.Instant;

/**
 * Consumed from medikart.commerce.order.payment_confirmed.
 * Used to mark the linked prescription as consumed (QA fix F-001).
 */
@Data
public class OrderFulfilledEvent {
    private String eventId;
    private String orderId;
    private String customerId;
    private String prescriptionId;   // may be null for OTC orders
    private Instant timestamp;
}
