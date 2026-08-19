package com.bookmyoccasion.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.UUID;

/**
 * Local-disk image storage. Swap this implementation for S3 later without changing callers.
 */
@Service
public class LocalImageStorageService implements ImageStorageService {

    private final Path root;

    public LocalImageStorageService(@Value("${app.storage.local-dir:./uploads}") String localDir) {
        this.root = Path.of(localDir, "venues").toAbsolutePath().normalize();
    }

    @Override
    public String store(MultipartFile file) {
        try {
            Files.createDirectories(root);
            String original = file.getOriginalFilename() == null ? "venue.jpg" : file.getOriginalFilename();
            String extension = original.contains(".") ? original.substring(original.lastIndexOf('.')) : ".jpg";
            String filename = UUID.randomUUID() + extension.toLowerCase(Locale.ROOT);
            Path destination = root.resolve(filename);
            file.transferTo(destination);
            return "/images/venues/" + filename;
        } catch (IOException ex) {
            throw new IllegalStateException("Could not store image", ex);
        }
    }
}
