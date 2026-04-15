package com.medikart.prescription.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaTopicConfig {

    @Value("${medikart.kafka.topics.prescription-uploaded}")
    private String prescriptionUploadedTopic;

    @Value("${medikart.kafka.topics.prescription-approved}")
    private String prescriptionApprovedTopic;

    @Value("${medikart.kafka.topics.prescription-rejected}")
    private String prescriptionRejectedTopic;

    @Bean
    public NewTopic prescriptionUploadedTopic() {
        return TopicBuilder.name(prescriptionUploadedTopic)
                .partitions(3)
                .replicas(2)
                .build();
    }

    @Bean
    public NewTopic prescriptionApprovedTopic() {
        return TopicBuilder.name(prescriptionApprovedTopic)
                .partitions(3)
                .replicas(2)
                .build();
    }

    @Bean
    public NewTopic prescriptionRejectedTopic() {
        return TopicBuilder.name(prescriptionRejectedTopic)
                .partitions(3)
                .replicas(2)
                .build();
    }

    // QA Fix F-005: Dead Letter Topics
    @Bean
    public NewTopic prescriptionApprovedDlt() {
        return TopicBuilder.name(prescriptionApprovedTopic + ".DLT")
                .partitions(1)
                .replicas(2)
                .build();
    }

    @Bean
    public NewTopic prescriptionRejectedDlt() {
        return TopicBuilder.name(prescriptionRejectedTopic + ".DLT")
                .partitions(1)
                .replicas(2)
                .build();
    }
}
