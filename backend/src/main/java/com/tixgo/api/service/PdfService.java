package com.tixgo.api.service;

import com.tixgo.api.model.Booking;
import java.io.ByteArrayInputStream;

public interface PdfService {
    ByteArrayInputStream generateTicketPdf(Booking booking);
}
