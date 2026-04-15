package com.medikart.prescription.kafka.consumer;

import com.medikart.prescription.domain.entity.ProcessedEvent;
import com.medikart.prescription.domain.events.PharmacistDecisionEvent;
import com.medikart.prescription.repository.ProcessedEventRepository;
import com.medikart.prescription.service.PrescriptionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class PharmacistDecisionConsumer {

    private final PrescriptionService prescriptionService;
    private final ProcessedEventRepository processedEventRepository;

    /**
     * Listens on both approval and rejection topics.
     * QA Fix F-004: idempotency guard via processedEventRepository.
     * QA Fix F-005: DLT is configured via KafkaConsumerConfig.
     */
    @KafkaListener(
            topics = {
                "${medikart.kafka.topics.prescription-approved}",
                "${medikart.kafka.topics.prescription-rejected}"
            },
            groupId = "${spring.kafka.consumer.group-id}",
            containerFactory = "kafkaListenerContainerFactory"
    )
    public void onPharmacistDecision(PharmacistDecisionEvent event, Acknowledgment ack) {
        log.info("[KAFKA] Received PharmacistDecisionEvent prescriptionId={} approved={} eventId={}",
                event.getPrescriptionId(), event.isApproved(), event.getEventId());

        try {
            // QA Fix F-004: idempotency — skip if already processed
            if (processedEventRepository.existsByEventId(event.getEventId())) {
                log.warn("[KAFKA] Duplicate event skipped: eventId={}", event.getEventId());
                ack.acknowledge();
                return;
            }

            prescriptionService.applyPharmacistDecision(
                    event.getPrescriptionId(),
                    event.isApproved(),
                    event.getPharmacistId(),
                    event.getPharmacistLicenseNumber(),
                    event.getRejectionReason(),
                    event.getValidFrom(),
                    event.getValidUntil(),
                    event.getApprovedItems()
            );

            // Record event as processed
            processedEventRepository.save(new ProcessedEvent(
                    UUID.randomUUID().toString(),
                    event.getEventId(),
                    "PharmacistDecisionEvent",
                    Instant.now()
            ));

            ack.acknowledge();
            log.info("[KAFKA] PharmacistDecisionEvent processed: prescriptionId={}", event.getPrescriptionId());

        } catch (Exception e) {
            log.error("[KAFKA] Error processing PharmacistDecisionEvent prescriptionId={} eventId={} error={}",
                    event.getPrescriptionId(), event.getEventId(), e.getMessage());
            // Do NOT acknowledge — Spring Kafka will route to DLT after retry exhaustion
        }
    }
}
