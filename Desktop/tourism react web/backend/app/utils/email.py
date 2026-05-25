from app.config import settings


async def send_booking_confirmation(booking_data: dict) -> bool:
    if not settings.SMTP_HOST or not settings.SMTP_USER:
        return False
    try:
        import smtplib
        from email.mime.text import MIMEText

        msg = MIMEText(
            f"Dear {booking_data['customer_name']},\n\n"
            f"Your booking #{booking_data['booking_reference']} has been confirmed!\n\n"
            f"Package: {booking_data.get('package_title', 'N/A')}\n"
            f"Date: {booking_data.get('booking_date', 'N/A')}\n"
            f"Participants: {booking_data.get('num_participants', 'N/A')}\n"
            f"Total: {booking_data.get('total_price', 'N/A')} {booking_data.get('currency', 'EUR')}\n\n"
            f"Thank you for choosing us!\n"
            f"{settings.SITE_URL}"
        )
        msg["Subject"] = f"Booking Confirmation - #{booking_data['booking_reference']}"
        msg["From"] = settings.SMTP_USER
        msg["To"] = booking_data["customer_email"]

        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            if settings.SMTP_USER and settings.SMTP_PASSWORD:
                server.starttls()
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
        return True
    except Exception:
        return False


async def send_contact_auto_reply(contact_data: dict) -> bool:
    if not settings.SMTP_HOST or not settings.SMTP_USER:
        return False
    try:
        import smtplib
        from email.mime.text import MIMEText

        msg = MIMEText(
            f"Dear {contact_data['name']},\n\n"
            f"Thank you for contacting us. We have received your message "
            f"regarding '{contact_data['subject']}' and will get back to you shortly.\n\n"
            f"Best regards,\nThe Team\n{settings.SITE_URL}"
        )
        msg["Subject"] = f"Thank you for contacting us - {contact_data['subject']}"
        msg["From"] = settings.SMTP_USER
        msg["To"] = contact_data["email"]

        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            if settings.SMTP_USER and settings.SMTP_PASSWORD:
                server.starttls()
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
        return True
    except Exception:
        return False
