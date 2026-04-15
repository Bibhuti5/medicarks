package com.medikart.prescription.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.model.PresignedGetObjectRequest;

import java.io.IOException;
import java.time.Duration;

@Slf4j
@Service
@RequiredArgsConstructor
public class S3UploadService {

    private final S3Client s3Client;
    private final S3Presigner s3Presigner;

    @Value("${medikart.s3.bucket}")
    private String bucket;

    @Value("${medikart.s3.presigned-url-expiry-minutes:15}")
    private int presignedUrlExpiryMinutes;

    /**
     * Uploads a prescription file to S3.
     *
     * @param s3Key  the destination object key
     * @param file   the multipart file to upload
     */
    public void upload(String s3Key, MultipartFile file) {
        try {
            PutObjectRequest putRequest = PutObjectRequest.builder()
                    .bucket(bucket)
                    .key(s3Key)
                    .contentType(file.getContentType())
                    .contentLength(file.getSize())
                    .serverSideEncryption("aws:kms")
                    .build();

            s3Client.putObject(putRequest, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));
            log.info("[S3] Uploaded prescription file: s3Key={}", s3Key);

        } catch (IOException e) {
            log.error("[S3] Failed to upload prescription file: s3Key={} error={}", s3Key, e.getMessage());
            throw new RuntimeException("Failed to upload prescription file to S3.", e);
        }
    }

    /**
     * Generates a pre-signed GET URL valid for {@code presignedUrlExpiryMinutes} minutes.
     *
     * @param s3Key the S3 object key
     * @return time-limited pre-signed URL string
     */
    public String generatePresignedUrl(String s3Key) {
        GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
                .signatureDuration(Duration.ofMinutes(presignedUrlExpiryMinutes))
                .getObjectRequest(req -> req.bucket(bucket).key(s3Key))
                .build();

        PresignedGetObjectRequest presignedRequest = s3Presigner.presignGetObject(presignRequest);
        log.info("[S3] Generated pre-signed URL for s3Key={} expiryMinutes={}", s3Key, presignedUrlExpiryMinutes);
        return presignedRequest.url().toString();
    }
}
