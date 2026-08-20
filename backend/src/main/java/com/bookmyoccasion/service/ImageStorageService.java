package com.bookmyoccasion.service;

import org.springframework.web.multipart.MultipartFile;

/**
 * Abstraction so AWS S3 can replace local disk storage later without rewriting controllers.
 */
public interface ImageStorageService {

    String store(MultipartFile file);

    String store(MultipartFile file, String folder);
}
