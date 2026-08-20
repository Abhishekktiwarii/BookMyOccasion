package com.bookmyoccasion.entity;

import com.bookmyoccasion.enums.QuoteStatus;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = false)
public class QuoteStatusConverter implements AttributeConverter<QuoteStatus, String> {

    @Override
    public String convertToDatabaseColumn(QuoteStatus status) {
        return status == null ? null : status.name();
    }

    @Override
    public QuoteStatus convertToEntityAttribute(String value) {
        if (value == null || value.isBlank()) {
            return QuoteStatus.SENT;
        }
        if ("ACCEPTED".equals(value)) {
            return QuoteStatus.BOOKED;
        }
        return QuoteStatus.valueOf(value);
    }
}
