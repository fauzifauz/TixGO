package com.tixgo.api.service;

public interface EmailService {
    void sendResetPasswordEmail(String to, String token);

    void sendBookingConfirmationEmail(String to, String bookingCode);

    void sendRefundNotificationEmail(String to, String bookingCode, String status);

    void sendAdminPaymentNotification(com.tixgo.api.model.Booking booking);

    void sendRefundRequestAdminNotification(com.tixgo.api.model.Booking booking);

    void sendRefundStatusUserUpdate(com.tixgo.api.model.Booking booking, String statusLabel);
}
