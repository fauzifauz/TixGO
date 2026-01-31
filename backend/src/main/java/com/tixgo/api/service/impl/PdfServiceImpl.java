package com.tixgo.api.service.impl;

import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.Image;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.*;
import com.lowagie.text.pdf.draw.DottedLineSeparator;
import com.tixgo.api.model.Booking;
import com.tixgo.api.model.Passenger;
import com.tixgo.api.service.PdfService;
import org.springframework.stereotype.Service;

import java.awt.*;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.stream.Stream;

@Service
public class PdfServiceImpl implements PdfService {

    @Override
    public ByteArrayInputStream generateTicketPdf(Booking booking) {
        Document document = new Document(PageSize.A4);
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter writer = PdfWriter.getInstance(document, out);
            document.open();

            // Fonts
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 24, Color.getHSBColor(0.6f, 0.8f, 0.4f));
            Font subHeaderFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, Color.DARK_GRAY);
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.BLACK);
            Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.BLACK);
            Font smallFont = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY);

            // Header - Logo and Title
            PdfPTable headerTable = new PdfPTable(2);
            headerTable.setWidthPercentage(100);
            headerTable.setWidths(new int[] { 3, 1 });

            PdfPCell titleCell = new PdfPCell(new Phrase("E-Ticket TixGO", headerFont));
            titleCell.setBorder(Rectangle.NO_BORDER);
            titleCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            headerTable.addCell(titleCell);

            PdfPCell codeCell = new PdfPCell(new Phrase("BOOKING CODE\n" + booking.getBookingCode(), subHeaderFont));
            codeCell.setBorder(Rectangle.NO_BORDER);
            codeCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
            headerTable.addCell(codeCell);

            document.add(headerTable);
            document.add(new Paragraph("\n"));

            // Main Info Table (Route & Time)
            PdfPTable infoTable = new PdfPTable(3);
            infoTable.setWidthPercentage(100);
            infoTable.setSpacingBefore(10);
            infoTable.setSpacingAfter(10);

            // Origin
            PdfPCell originCell = createInfoCell("KEBERANGKATAN",
                    booking.getSchedule().getOriginStation().getName() + " ("
                            + booking.getSchedule().getOriginStation().getCode() + ")",
                    booking.getSchedule().getDepartureTime().format(DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm")),
                    boldFont, normalFont);
            infoTable.addCell(originCell);

            // Arrow/Train
            PdfPCell trainCell = new PdfPCell(
                    new Phrase(">>>>\n" + booking.getSchedule().getTrain().getName(), boldFont));
            trainCell.setBorder(Rectangle.NO_BORDER);
            trainCell.setHorizontalAlignment(Element.ALIGN_CENTER);
            trainCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            infoTable.addCell(trainCell);

            // Destination
            PdfPCell destCell = createInfoCell("KEDATANGAN",
                    booking.getSchedule().getDestinationStation().getName() + " ("
                            + booking.getSchedule().getDestinationStation().getCode() + ")",
                    booking.getSchedule().getArrivalTime().format(DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm")),
                    boldFont, normalFont);
            destCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
            infoTable.addCell(destCell);

            document.add(infoTable);

            // Divider
            DottedLineSeparator dottedline = new DottedLineSeparator();
            dottedline.setOffset(-2);
            dottedline.setGap(2f);
            document.add(new Chunk(dottedline));
            document.add(new Paragraph("\n"));

            // Passenger List Header
            Paragraph pHeader = new Paragraph("DETAIL PENUMPANG", subHeaderFont);
            pHeader.setSpacingAfter(10);
            document.add(pHeader);

            // Passenger Table
            PdfPTable table = new PdfPTable(4);
            table.setWidthPercentage(100);
            table.setWidths(new int[] { 1, 3, 3, 1 });

            Stream.of("No", "Nama Penumpang", "Nomor Identitas", "Kursi")
                    .forEach(columnTitle -> {
                        PdfPCell header = new PdfPCell();
                        header.setBackgroundColor(Color.LIGHT_GRAY);
                        header.setBorderWidth(1);
                        header.setPhrase(new Phrase(columnTitle, boldFont));
                        header.setPadding(5);
                        header.setHorizontalAlignment(Element.ALIGN_CENTER);
                        table.addCell(header);
                    });

            int count = 1;
            for (Passenger passenger : booking.getPassengers()) {
                table.addCell(createTableCell(String.valueOf(count++), normalFont, Element.ALIGN_CENTER));
                table.addCell(createTableCell(passenger.getName(), normalFont, Element.ALIGN_LEFT));
                table.addCell(createTableCell(passenger.getIdentityNumber(), normalFont, Element.ALIGN_LEFT));
                table.addCell(createTableCell(passenger.getSeatNumber(), boldFont, Element.ALIGN_CENTER));
            }

            document.add(table);
            document.add(new Paragraph("\n"));

            // Footer / Notes
            Paragraph notes = new Paragraph(
                    "Catatan:\n1. Tunjukkan E-Ticket ini (digital/cetak) beserta identitas asli saat boarding.\n2. Datanglah ke stasiun minimal 30 menit sebelum keberangkatan.",
                    smallFont);
            document.add(notes);

            // QR Code Placeholder (Using a simple barcode or just a box since we don't have
            // QR lib)
            // But we can use Barcode128 for the booking code
            PdfContentByte cb = writer.getDirectContent();
            Barcode128 barcode128 = new Barcode128();
            barcode128.setCode(booking.getBookingCode());
            barcode128.setCodeType(Barcode128.CODE128);
            Image code128Image = barcode128.createImageWithBarcode(cb, null, null);
            code128Image.setAlignment(Element.ALIGN_RIGHT);
            code128Image.scalePercent(150);
            document.add(code128Image);

            document.close();

        } catch (DocumentException ex) {
            ex.printStackTrace();
        }

        return new ByteArrayInputStream(out.toByteArray());
    }

    private PdfPCell createInfoCell(String label, String value, String subValue, Font labelFont, Font valueFont) {
        PdfPCell cell = new PdfPCell();
        cell.setBorder(Rectangle.NO_BORDER);
        cell.addElement(new Phrase(label, labelFont));
        cell.addElement(new Phrase(value, valueFont));
        cell.addElement(new Phrase(subValue, valueFont));
        return cell;
    }

    private PdfPCell createTableCell(String text, Font font, int alignment) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setPadding(5);
        cell.setHorizontalAlignment(alignment);
        return cell;
    }
}
