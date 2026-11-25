import logging
import secrets
import smtplib
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.core.exceptions import ImproperlyConfigured
from django.core.mail import send_mail

from .models import EmailVerificationCode

logger = logging.getLogger(__name__)


def new_verification_code():
    return f'{secrets.randbelow(1_000_000):06d}'


def save_verification_code(user, code, sent_at):
    return EmailVerificationCode.objects.update_or_create(
        user=user,
        defaults={
            'code_hash': make_password(code),
            'expires_at': sent_at + timedelta(minutes=settings.EMAIL_VERIFICATION_CODE_TTL_MINUTES),
            'last_sent_at': sent_at,
            'attempts': 0,
            'consumed_at': None,
        },
    )[0]


def send_verification_email(user, code):
    try:
        sent = send_mail(
            subject='Verify your email address',
            message=(
                f'Your {settings.INSTITUTE_NAME} verification code is {code}.\n\n'
                f'This code expires in {settings.EMAIL_VERIFICATION_CODE_TTL_MINUTES} minutes. '
                'If you did not create an account, you can ignore this email. '
                'After verifying, if you have not set a password, use the Forgot Password option to create one.'
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )
    except (ImproperlyConfigured, OSError, smtplib.SMTPException, ValueError):
        logger.exception('Could not send verification email for user_id=%s', user.pk)
        return False

    if sent != 1:
        logger.error('Verification email backend did not deliver a message for user_id=%s', user.pk)
        return False
    return True
