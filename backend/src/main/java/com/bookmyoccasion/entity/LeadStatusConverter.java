package com.bookmyoccasion.entity;

import com.bookmyoccasion.enums.LeadStatus;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = false)
public class LeadStatusConverter implements AttributeConverter<LeadStatus, String> {

    @Override
    public String convertToDatabaseColumn(LeadStatus status) {
        return status == null ? null : status.name();
    }

    @Override
    public LeadStatus convertToEntityAttribute(String value) {
        if (value == null || value.isBlank()) {
            return LeadStatus.NEW;
        }
        return switch (value) {
            case "SENT" -> LeadStatus.NEW;
            case "QUOTED" -> LeadStatus.QUOTE_SENT;
            case "DECLINED" -> LeadStatus.REJECTED;
            default -> LeadStatus.valueOf(value);
        };
    }
}
