package com.tixgo.api.service.impl;

import com.tixgo.api.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService {

        @Autowired
        private JavaMailSender mailSender;

        @Override
        public void sendResetPasswordEmail(String to, String token) {
                try {
                        jakarta.mail.internet.MimeMessage message = mailSender.createMimeMessage();
                        org.springframework.mail.javamail.MimeMessageHelper helper = new org.springframework.mail.javamail.MimeMessageHelper(
                                        message, true);

                        helper.setTo(to);
                        helper.setSubject("TixGo - Reset Password Request");

                        String resetLink = "http://localhost:5173/reset-password?token=" + token;

                        String htmlContent = "<html>"
                                        + "<body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333;'>"
                                        + "<div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;'>"
                                        + "<div style='text-align: center; margin-bottom: 20px;'>"
                                        + "<h1 style='color: #007bff;'>TixGo</h1>"
                                        + "</div>"
                                        + "<h3>Halo,</h3>"
                                        + "<p>Kami menerima permintaan untuk mereset password akun TixGo Anda.</p>"
                                        + "<p>Silakan klik tombol di bawah ini untuk membuat password baru:</p>"
                                        + "<div style='text-align: center; margin: 30px 0;'>"
                                        + "<a href='" + resetLink
                                        + "' style='background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;'>Reset Password</a>"
                                        + "</div>"
                                        + "<p>Atau salin link ini ke browser Anda:</p>"
                                        + "<p><a href='" + resetLink + "'>" + resetLink + "</a></p>"
                                        + "<p style='color: #666; font-size: 0.9em;'>Link ini akan kadaluarsa dalam 24 jam. Jika Anda tidak merasa meminta reset password, abaikan email ini.</p>"
                                        + "<hr style='border: 0; border-top: 1px solid #eee; margin: 20px 0;'>"
                                        + "<p style='text-align: center; color: #999; font-size: 0.8em;'>&copy; 2024 TixGo. All rights reserved.</p>"
                                        + "</div>"
                                        + "</body>"
                                        + "</html>";

                        helper.setText(htmlContent, true);
                        mailSender.send(message);
                        System.out.println("Reset password link generated: " + resetLink); // For debugging purposes

                } catch (jakarta.mail.MessagingException e) {
                        e.printStackTrace();
                        throw new RuntimeException("Gagal mengirim email reset password");
                }
        }

        @Override
        public void sendBookingConfirmationEmail(String to, String bookingCode) {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setTo(to);
                message.setSubject("TixGo - Booking Confirmation");
                message.setText("Thank you for your booking! Your booking code is: " + bookingCode);
                mailSender.send(message);
        }

        @Override
        public void sendRefundNotificationEmail(String to, String bookingCode, String status) {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setTo(to);
                message.setSubject("TixGo - Refund Status Update");
                message.setText("Your refund for booking " + bookingCode + " has been " + status + ".");
                mailSender.send(message);
        }

        @org.springframework.beans.factory.annotation.Value("${tixgo.admin.email}")
        private String adminEmail;

        @Override
        public void sendAdminPaymentNotification(com.tixgo.api.model.Booking booking) {
                try {
                        jakarta.mail.internet.MimeMessage message = mailSender.createMimeMessage();
                        org.springframework.mail.javamail.MimeMessageHelper helper = new org.springframework.mail.javamail.MimeMessageHelper(
                                        message, true);

                        helper.setTo(adminEmail);
                        helper.setSubject("TixGo - [ADMIN NOTIFICATION] Tiket Telah Terbayar - "
                                        + booking.getBookingCode());

                        StringBuilder htmlContent = new StringBuilder();
                        htmlContent.append("<html><body style='font-family: Arial, sans-serif;'>");
                        htmlContent.append(
                                        "<div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;'>");
                        htmlContent.append(
                                        "<h2 style='color: #1a56db; text-align: center;'>Notifikasi Pembayaran Tiket</h2>");
                        htmlContent.append("<p>Halo Admin, pesan baru untuk pembayaran tiket yang berhasil.</p>");
                        htmlContent.append("<div style='background: #f8fafc; padding: 15px; border-radius: 8px;'>");
                        htmlContent.append("<h3>Detail Booking</h3>");
                        htmlContent.append("<p><strong>Kode Booking:</strong> ").append(booking.getBookingCode())
                                        .append("</p>");
                        htmlContent.append("<p><strong>Pelanggan:</strong> ")
                                        .append(booking.getCustomer().getFullName())
                                        .append(" (").append(booking.getCustomer().getEmail()).append(")</p>");
                        htmlContent.append("<p><strong>Total Bayar:</strong> Rp ")
                                        .append(String.format("%,.0f", booking.getTotalPrice())).append("</p>");
                        htmlContent.append("<p><strong>Kereta:</strong> ")
                                        .append(booking.getSchedule().getTrain().getName())
                                        .append("</p>");
                        htmlContent.append("<p><strong>Rute:</strong> ")
                                        .append(booking.getSchedule().getOriginStation().getName())
                                        .append(" -> ").append(booking.getSchedule().getDestinationStation().getName())
                                        .append("</p>");
                        htmlContent.append("</div>");

                        htmlContent.append("<h3>Daftar Penumpang</h3>");
                        htmlContent.append("<table style='width: 100%; border-collapse: collapse;'>");
                        htmlContent.append(
                                        "<tr style='background: #f1f5f9;'><th style='padding: 8px; border: 1px solid #ddd;'>Nama</th><th style='padding: 8px; border: 1px solid #ddd;'>No. Identitas</th><th style='padding: 8px; border: 1px solid #ddd;'>Kursi</th></tr>");
                        for (com.tixgo.api.model.Passenger p : booking.getPassengers()) {
                                htmlContent.append("<tr>");
                                htmlContent.append("<td style='padding: 8px; border: 1px solid #ddd;'>")
                                                .append(p.getName())
                                                .append("</td>");
                                htmlContent.append("<td style='padding: 8px; border: 1px solid #ddd;'>")
                                                .append(p.getIdentityNumber())
                                                .append("</td>");
                                htmlContent.append(
                                                "<td style='padding: 8px; border: 1px solid #ddd; text-align: center;'>")
                                                .append(p.getSeatNumber()).append("</td>");
                                htmlContent.append("</tr>");
                        }
                        htmlContent.append("</table>");

                        htmlContent.append(
                                        "<p style='margin-top: 20px; font-size: 0.8em; color: #64748b; text-align: center;'>&copy; 2024 TixGo System Notification</p>");
                        htmlContent.append("</div></body></html>");

                        helper.setText(htmlContent.toString(), true);
                        mailSender.send(message);
                } catch (Exception e) {
                        e.printStackTrace();
                }
        }

        @Override
        public void sendRefundRequestAdminNotification(com.tixgo.api.model.Booking booking) {
                try {
                        jakarta.mail.internet.MimeMessage message = mailSender.createMimeMessage();
                        org.springframework.mail.javamail.MimeMessageHelper helper = new org.springframework.mail.javamail.MimeMessageHelper(
                                        message, true);

                        helper.setTo(adminEmail);
                        helper.setSubject("TixGo - [REFUND REQUEST] Pengajuan Pengembalian Dana - "
                                        + booking.getBookingCode());

                        StringBuilder htmlContent = new StringBuilder();
                        htmlContent.append("<html><body style='font-family: Arial, sans-serif;'>");
                        htmlContent.append(
                                        "<div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;'>");
                        htmlContent.append(
                                        "<h2 style='color: #ea580c; text-align: center;'>Pengajuan Refund Tiket</h2>");
                        htmlContent.append(
                                        "<p>Halo Admin, terdapat pengajuan pengembalian dana (refund) untuk tiket berikut:</p>");
                        htmlContent.append(
                                        "<div style='background: #fff7ed; padding: 15px; border-radius: 8px; border: 1px solid #fed7aa;'>");
                        htmlContent.append("<p><strong>Kode Booking:</strong> ").append(booking.getBookingCode())
                                        .append("</p>");
                        htmlContent.append("<p><strong>Pelanggan:</strong> ")
                                        .append(booking.getCustomer().getFullName()).append(" (")
                                        .append(booking.getCustomer().getEmail()).append(")</p>");
                        htmlContent.append("<p><strong>Total Bayar:</strong> Rp ")
                                        .append(String.format("%,.0f", booking.getTotalPrice())).append("</p>");
                        htmlContent.append("<p><strong>Kereta:</strong> ")
                                        .append(booking.getSchedule().getTrain().getName()).append("</p>");
                        htmlContent.append("</div>");
                        htmlContent.append(
                                        "<p style='margin-top: 20px;'>Silakan cek Admin Panel untuk memberikan persetujuan atau menolak permintaan ini.</p>");
                        htmlContent.append(
                                        "<p style='font-size: 0.8em; color: #64748b; text-align: center;'>&copy; 2024 TixGo System Notification</p>");
                        htmlContent.append("</div></body></html>");

                        helper.setText(htmlContent.toString(), true);
                        mailSender.send(message);
                } catch (Exception e) {
                        e.printStackTrace();
                }
        }

        @Override
        public void sendRefundStatusUserUpdate(com.tixgo.api.model.Booking booking, String statusLabel) {
                try {
                        jakarta.mail.internet.MimeMessage message = mailSender.createMimeMessage();
                        org.springframework.mail.javamail.MimeMessageHelper helper = new org.springframework.mail.javamail.MimeMessageHelper(
                                        message, true);

                        helper.setTo(booking.getCustomer().getEmail());
                        helper.setSubject("TixGo - Update Status Refund Tiket - " + booking.getBookingCode());

                        String color = "#16a34a"; // Green for approved
                        if (statusLabel.equalsIgnoreCase("Menunggu Persetujuan"))
                                color = "#ea580c";
                        else if (statusLabel.equalsIgnoreCase("Di TolAK"))
                                color = "#dc2626";

                        StringBuilder htmlContent = new StringBuilder();
                        htmlContent.append("<html><body style='font-family: Arial, sans-serif;'>");
                        htmlContent.append(
                                        "<div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;'>");
                        htmlContent.append("<h2 style='color: ").append(color)
                                        .append("; text-align: center;'>Update Status Refund</h2>");
                        htmlContent.append("<p>Halo ").append(booking.getCustomer().getFullName()).append(",</p>");
                        htmlContent.append("<p>Status pengajuan refund Anda untuk kode booking <strong>")
                                        .append(booking.getBookingCode())
                                        .append("</strong> telah diperbarui menjadi:</p>");
                        htmlContent.append("<div style='text-align: center; margin: 30px 0;'>");
                        htmlContent.append("<span style='background: ").append(color).append(
                                        "; color: white; padding: 10px 20px; border-radius: 20px; font-weight: bold; font-size: 1.2rem;'>")
                                        .append(statusLabel).append("</span>");
                        htmlContent.append("</div>");

                        if (statusLabel.equalsIgnoreCase("Setuju")) {
                                htmlContent.append(
                                                "<p>Dana Anda akan diproses untuk pengembalian sesuai dengan metode pembayaran yang digunakan. Terima kasih.</p>");
                        } else if (statusLabel.equalsIgnoreCase("Di TolAK")) {
                                htmlContent.append(
                                                "<p>Mohon maaf, pengajuan refund Anda belum dapat kami setujui saat ini. Silakan hubungi customer service kami jika ada pertanyaan lebih lanjut.</p>");
                        }

                        htmlContent.append(
                                        "<p style='margin-top: 20px; font-size: 0.8em; color: #64748b; text-align: center;'>&copy; 2024 TixGo Team</p>");
                        htmlContent.append("</div></body></html>");

                        helper.setText(htmlContent.toString(), true);
                        mailSender.send(message);
                } catch (Exception e) {
                        e.printStackTrace();
                }
        }
}
