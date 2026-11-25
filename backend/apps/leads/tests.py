import re
from unittest.mock import patch

from django.core import mail
from django.test import override_settings
from django.urls import reverse
from rest_framework.test import APITestCase

from apps.accounts.models import User
from apps.leads.models import Lead


class LeadApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            email='admin@example.com',
            password='Admin@123',
            full_name='Admin User',
            mobile='9999999999',
            role=User.ROLE_ADMIN,
        )

    @override_settings(
        EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend',
        LEADS_NOTIFICATION_EMAIL='admissions@example.com',
    )
    def test_public_enquiry_creates_lead_and_notifies_admissions(self):
        response = self.client.post('/api/v1/leads/public_enquiry/', {
            'name': 'Jane Student',
            'mobile': '9876543210',
            'email': 'jane@example.com',
            'interested_course': 'PFS',
            'message': 'Interested in Python Full Stack',
        }, format='json')
        self.assertEqual(response.status_code, 201)
        lead = Lead.objects.get(pk=response.data['lead_id'])
        self.assertEqual(lead.email, 'jane@example.com')
        self.assertEqual(lead.interested_course, 'PFS')
        self.assertEqual(lead.source.name, 'Website')
        self.assertTrue(response.data['notification_sent'])
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ['admissions@example.com'])
        self.assertIn('Jane Student', mail.outbox[0].body)

    @override_settings(LEADS_NOTIFICATION_EMAIL='admissions@example.com')
    @patch('apps.leads.views.send_mail', return_value=0)
    def test_public_enquiry_is_saved_when_notification_cannot_be_sent(self, send_mail_mock):
        response = self.client.post('/api/v1/leads/public_enquiry/', {
            'name': 'Jane Student',
            'mobile': '9876543210',
            'email': 'jane@example.com',
        }, format='json')

        self.assertEqual(response.status_code, 201)
        self.assertFalse(response.data['notification_sent'])
        self.assertTrue(Lead.objects.filter(email='jane@example.com').exists())
        send_mail_mock.assert_called_once()

    def test_lead_list_requires_auth(self):
        response = self.client.get(reverse('lead-list'))
        self.assertEqual(response.status_code, 401)

    def test_conversion_requires_an_email_address(self):
        lead = Lead.objects.create(name='Jane Student', mobile='9876543210')
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(reverse('lead-convert', kwargs={'pk': lead.id}), {}, format='json')

        self.assertEqual(response.status_code, 400)
        self.assertFalse(User.objects.filter(role=User.ROLE_STUDENT).exists())

    @override_settings(EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend')
    def test_converted_student_must_verify_email_and_set_a_password(self):
        lead = Lead.objects.create(
            name='Jane Student',
            mobile='9876543210',
            email='jane@example.com',
        )
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(reverse('lead-convert', kwargs={'pk': lead.id}), {}, format='json')

        self.assertEqual(response.status_code, 200)
        user = User.objects.get(email='jane@example.com')
        self.assertFalse(user.is_active)
        self.assertFalse(user.email_verified)
        self.assertFalse(user.has_usable_password())
        self.assertEqual(len(mail.outbox), 1)

        code = re.search(r'\b\d{6}\b', mail.outbox[0].body).group()
        verification_response = self.client.post(
            reverse('verify-email'),
            {'email': user.email, 'code': code},
            format='json',
        )

        self.assertEqual(verification_response.status_code, 200)
        user.refresh_from_db()
        self.assertTrue(user.is_active)
        self.assertTrue(user.email_verified)
        self.assertFalse(user.has_usable_password())

        reset_request = self.client.post(
            reverse('password-forgot'),
            {'email': user.email},
            format='json',
        )
        self.assertEqual(reset_request.status_code, 200)
        self.assertEqual(len(mail.outbox), 2)

        reset_code = re.search(r'\b\d{6}\b', mail.outbox[1].body).group()
        reset_response = self.client.post(
            reverse('password-reset'),
            {
                'email': user.email,
                'code': reset_code,
                'password': 'P4ssword!Unique#826',
            },
            format='json',
        )

        self.assertEqual(reset_response.status_code, 200)
        user.refresh_from_db()
        self.assertTrue(user.check_password('P4ssword!Unique#826'))

    def test_conversion_rejects_a_password_supplied_by_staff(self):
        lead = Lead.objects.create(
            name='Jane Student',
            mobile='9876543210',
            email='jane@example.com',
        )
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            reverse('lead-convert', kwargs={'pk': lead.id}),
            {'password': 'StaffKnowsThis123!'},
            format='json',
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(User.objects.filter(email='jane@example.com').exists())
