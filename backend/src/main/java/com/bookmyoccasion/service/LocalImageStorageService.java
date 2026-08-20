package com.bookmyoccasion.service;

import com.bookmyoccasion.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
 * Local-disk image storage. Swap this implementation for S3 later without changing callers.
 */
@Service
public class LocalImageStorageService implements ImageStorageService {

    public static final long MAX_BYTES = 5L * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png", "image/webp");
    private static final Set<String> ALLOWED_EXT = Set.of(".jpg", ".jpeg", ".png", ".webp");

    private final Path base;

    public LocalImageStorageService(@Value("${app.storage.local-dir:./uploads}") String localDir) {
        this.base = Path.of(localDir).toAbsolutePath().normalize();
    }

    @Override
    public String store(MultipartFile file) {
        return store(file, "venues");
    }

    @Override
    public String store(MultipartFile file, String folder) {
        validate(file);
        String safeFolder = sanitizeFolder(folder);
        try {
            Path dir = base.resolve(safeFolder);
            Files.createDirectories(dir);
            String extension = extension(file);
            String filename = UUID.randomUUID() + extension;
            Path destination = dir.resolve(filename);
            file.transferTo(destination);
            return "/images/" + safeFolder + "/" + filename;
        } catch (IOException ex) {
            throw new IllegalStateException("Could not store image", ex);
        }
    }

    private void validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please choose an image to upload.");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new BadRequestException("Image must be 5 MB or smaller.");
        }
        String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
        if (!ALLOWED_TYPES.contains(contentType)) {
            throw new BadRequestException("Only JPG, PNG and WEBP images are allowed.");
        }
        String extension = extension(file);
        if (!ALLOWED_EXT.contains(extension)) {
            throw new BadRequestException("Only JPG, PNG and WEBP images are allowed.");
        }
    }

    private String extension(MultipartFile file) {
        String original = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase(Locale.ROOT);
        if (original.contains(".")) {
            String ext = original.substring(original.lastIndexOf('.'));
            if (ALLOWED_EXT.contains(ext)) {
                return ext;
            }
        }
        String type = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
        return switch (type) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };
    }

    private String sanitizeFolder(String folder) {
        if (folder == null || folder.isBlank()) {
            return "venues";
        }
        String cleaned = folder.trim().toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9_-]", "");
        return cleaned.isBlank() ? "venues" : cleaned;
    }
}
