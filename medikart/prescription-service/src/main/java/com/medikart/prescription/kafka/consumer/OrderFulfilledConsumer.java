package com.medikart.prescription.kafka.consumer;

import com.medikart.prescription.domain.events.OrderFulfilledEvent;
import com.medikart.prescription.service.PrescriptionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;

/**
 * Consumes order payment confirmation events to mark prescriptions as consumed.
 * QA Fix F-001: prevents prescription re-use across orders.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class OrderFulfilledConsumer {

    private final PrescriptionService prescriptionService;

    @KafkaListener(
            topics = "medikart.commerce.order.payment_confirmed",
            groupId = "${spring.kafka.consumer.group-id}",
            containerFactory = "kafkaListenerContainerFactory"
    )
    public void onOrderFulfilled(OrderFulfilledEvent event, Acknowledgment ack) {
        log.info("[KAFKA] Received OrderFulfilledEvent orderId={} prescriptionId={}",
                event.getOrderId(), event.getPrescriptionId());

        try {
            prescriptionService.markAsConsumed(event.getPrescriptionId());
            ack.acknowledge();
        } catch (Exception e) {
            log.error("[KAFKA] Failed to mark prescription as consumed for orderId={} prescriptionId={} error={}",
                    event.getOrderId(), event.getPrescriptionId(), e.getMessage());
        }
    }
}
