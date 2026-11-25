import logging
from smtplib import SMTPException

from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from apps.accounts.models import User
from apps.accounts.permissions import IsAdminOrCounsellor
from apps.accounts.verification import new_verification_code, save_verification_code, send_verification_email
from apps.students.models import StudentProfile

from .models import FollowUp, Lead, LeadSource
from .serializers import FollowUpSerializer, LeadConversionSerializer, LeadSerializer, LeadSourceSerializer

logger = logging.getLogger(__name__)


class PublicEnquiryThrottle(ScopedRateThrottle):
    scope = 'public_enquiry'


class LeadSourceViewSet(viewsets.ModelViewSet):
    queryset = LeadSource.objects.all()
    serializer_class = LeadSourceSerializer
    permission_classes = [IsAdminOrCounsellor]


class LeadViewSet(viewsets.ModelViewSet):
    queryset = Lead.objects.select_related('source', 'assigned_to').all()
    serializer_class = LeadSerializer
    permission_classes = [IsAdminOrCounsellor]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'assigned_to', 'interested_course']
    search_fields = ['name', 'mobile', 'email', 'college_name']
    ordering_fields = ['created_at', 'status']
    ordering = ['-created_at']

    @action(
        detail=False,
        methods=['post'],
        permission_classes=[AllowAny],
        throttle_classes=[PublicEnquiryThrottle],
    )
    def public_enquiry(self, request):
        source, _ = LeadSource.objects.get_or_create(name='Website')
        payload = {'name': request.data.get('name'), 'mobile': request.data.get('mobile'), 'email': request.data.get('email', ''), 'interested_course': request.data.get('interested_course', ''), 'message': request.data.get('message', ''), 'source': source.id, 'status': Lead.STATUS_NEW}
        serializer = LeadSerializer(data=payload)
        serializer.is_valid(raise_exception=True)
        lead = serializer.save()
        try:
            notification_sent = send_mail(
                subject=f'New website enquiry for {settings.INSTITUTE_NAME}',
                message=(
                    f'Name: {lead.name}\n'
                    f'Phone: {lead.mobile}\n'
                    f'Email: {lead.email or "Not provided"}\n'
                    f'Course interest: {lead.interested_course or "Not specified"}\n'
                    f'Message: {lead.message or "No message provided"}'
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[settings.LEADS_NOTIFICATION_EMAIL],
                fail_silently=False,
            ) == 1
        except (OSError, SMTPException):
            logger.exception('Could not send an enquiry notification for lead %s.', lead.pk)
            notification_sent = False
        else:
            if not notification_sent:
                logger.error('No enquiry notification was sent for lead %s.', lead.pk)

        return Response({
            'detail': 'Enquiry received successfully.',
            'lead_id': lead.id,
            'notification_sent': notification_sent,
        }, status=201)

    @action(detail=True, methods=['get'])
    def notes(self, request, pk=None):
        notes = FollowUp.objects.filter(lead=self.get_object())
        return Response(FollowUpSerializer(notes, many=True).data)

    @action(detail=True, methods=['post'])
    def add_note(self, request, pk=None):
        lead = self.get_object()
        serializer = FollowUpSerializer(data={'lead': lead.id, 'note': request.data.get('note'), 'follow_up_date': request.data.get('follow_up_date')})
        serializer.is_valid(raise_exception=True)
        serializer.save(created_by=request.user)
        return Response(serializer.data, status=201)

    @action(detail=True, methods=['post'])
    def convert(self, request, pk=None):
        lead = self.get_object()
        serializer = LeadConversionSerializer(data={
            'email': request.data['email'] if 'email' in request.data else lead.email,
            'full_name': request.data.get('full_name', lead.name),
            'city': request.data.get('city', ''),
            **({'password': request.data['password']} if 'password' in request.data else {}),
        })
        serializer.is_valid(raise_exception=True)
        name = serializer.validated_data.get('full_name', lead.name)
        email = serializer.validated_data['email']

        with transaction.atomic():
            user = User.objects.create_user(
                email=email,
                password=None,
                full_name=name.strip(),
                mobile=lead.mobile,
                role=User.ROLE_STUDENT,
                is_active=False,
                email_verified=False,
            )
            student = StudentProfile.objects.create(
                user=user,
                student_code=f"STU-{lead.pk:04d}",
                college=lead.college_name,
                city=serializer.validated_data.get('city', ''),
                branch=lead.branch,
                degree=lead.interested_course,
                is_active=False,
            )
            code = new_verification_code()
            save_verification_code(user, code, timezone.now())
            lead.converted_student = student.id
            lead.status = Lead.STATUS_CONVERTED
            lead.save(update_fields=['converted_student', 'status'])

        if not send_verification_email(user, code):
            return Response(
                {
                    'detail': (
                        'Student account was created, but the verification email could not be sent. '
                        'Please resend verification.'
                    ),
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return Response({
            'detail': 'Student profile created. The student must verify their email and use Forgot Password to set a password before signing in.',
            'student_id': student.id,
        })
