package com.medikart.prescription.kafka.producer;

import com.medikart.prescription.domain.events.PrescriptionUploadedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;

import java.util.concurrent.CompletableFuture;

@Slf4j
@Component
@RequiredArgsConstructor
public class PrescriptionEventProducer {

    @Value("${medikart.kafka.topics.prescription-uploaded}")
    private String prescriptionUploadedTopic;

    private final KafkaTemplate<String, Object> kafkaTemplate;

    /**
     * Publishes a PrescriptionUploadedEvent to Kafka.
     * Partitioned by customerId to preserve per-customer ordering.
     */
    public void publishPrescriptionUploaded(PrescriptionUploadedEvent event) {
        CompletableFuture<SendResult<String, Object>> future =
                kafkaTemplate.send(prescriptionUploadedTopic, event.getCustomerId(), event);

        future.whenComplete((result, ex) -> {
            if (ex != null) {
                log.error("[KAFKA] Failed to publish PrescriptionUploadedEvent prescriptionId={} error={}",
                        event.getPrescriptionId(), ex.getMessage());
            } else {
                log.info("[KAFKA] Published PrescriptionUploadedEvent prescriptionId={} topic={} partition={} offset={}",
                        event.getPrescriptionId(),
                        result.getRecordMetadata().topic(),
                        result.getRecordMetadata().partition(),
                        result.getRecordMetadata().offset());
            }
        });
    }
}
