package com.bookmyoccasion.service;

import com.bookmyoccasion.dto.InvoiceDto;
import com.bookmyoccasion.entity.Invoice;
import com.bookmyoccasion.entity.User;
import com.bookmyoccasion.enums.Role;
import com.bookmyoccasion.exception.ForbiddenException;
import com.bookmyoccasion.exception.ResourceNotFoundException;
import com.bookmyoccasion.repository.InvoiceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final AuthService authService;
    private final CheckoutService checkoutService;

    public InvoiceService(InvoiceRepository invoiceRepository, AuthService authService, CheckoutService checkoutService) {
        this.invoiceRepository = invoiceRepository;
        this.authService = authService;
        this.checkoutService = checkoutService;
    }

    @Transactional(readOnly = true)
    public InvoiceDto get(Long id) {
        Invoice invoice = invoiceRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found"));
        assertCanView(invoice);
        return checkoutService.toInvoiceDto(invoice, invoice.getBooking());
    }

    @Transactional(readOnly = true)
    public InvoiceDto forBooking(Long bookingId) {
        Invoice invoice = invoiceRepository.findDetailedByBookingId(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found"));
        assertCanView(invoice);
        return checkoutService.toInvoiceDto(invoice, invoice.getBooking());
    }

    private void assertCanView(Invoice invoice) {
        User user = authService.requireUser();
        boolean customer = invoice.getCustomer().getId().equals(user.getId());
        boolean owner = invoice.getVenue().getOwner() != null && invoice.getVenue().getOwner().getId().equals(user.getId());
        boolean admin = user.getRole() == Role.ADMIN;
        if (!customer && !owner && !admin) {
            throw new ForbiddenException("You cannot view this invoice.");
        }
    }
}
