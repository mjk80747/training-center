from django.urls import reverse
from rest_framework.test import APITestCase

from apps.accounts.models import User
from apps.batches.models import Batch, Enrolment
from apps.courses.models import Course
from apps.students.models import StudentProfile

from .models import Assessment, AssessmentResult


class AssessmentApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            email='admin@example.com',
            password='Admin@123',
            full_name='Admin User',
            mobile='9999999999',
            role=User.ROLE_ADMIN,
        )
        self.course = Course.objects.create(code='PFS', name='Python Full Stack', fee=1000)
        self.batch = Batch.objects.create(
            batch_code='PFS-001',
            course=self.course,
            name='Python Batch 1',
            start_date='2026-01-01',
            end_date='2026-05-01',
            start_time='18:30:00',
            end_time='20:30:00',
        )
        self.trainer = User.objects.create_user(
            email='trainer@example.com',
            password='Trainer@123',
            role=User.ROLE_TRAINER,
        )
        self.other_trainer = User.objects.create_user(
            email='other.trainer@example.com',
            password='Trainer@123',
            role=User.ROLE_TRAINER,
        )
        self.batch.trainer = self.trainer
        self.batch.save(update_fields=['trainer'])
        self.other_batch = Batch.objects.create(
            batch_code='PFS-002',
            course=self.course,
            name='Python Batch 2',
            start_date='2026-01-01',
            end_date='2026-05-01',
            start_time='18:30:00',
            end_time='20:30:00',
            trainer=self.other_trainer,
        )
        self.student_one = StudentProfile.objects.create(
            user=User.objects.create_user(
                email='student.one@example.com',
                password='Student@123',
                role=User.ROLE_STUDENT,
            ),
            student_code='STU-001',
        )
        self.student_two = StudentProfile.objects.create(
            user=User.objects.create_user(
                email='student.two@example.com',
                password='Student@123',
                role=User.ROLE_STUDENT,
            ),
            student_code='STU-002',
        )
        Enrolment.objects.create(student=self.student_one, batch=self.batch, course=self.course)
        Enrolment.objects.create(student=self.student_two, batch=self.other_batch, course=self.course)

    def test_assessment_list_requires_auth(self):
        response = self.client.get(reverse('assessment-list'))
        self.assertEqual(response.status_code, 401)

    def test_assessment_list_for_admin(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.get(reverse('assessment-list'))
        self.assertEqual(response.status_code, 200)

    def test_trainer_can_create_assessments_only_for_assigned_batches(self):
        self.client.force_authenticate(user=self.trainer)
        data = {
            'batch': self.batch.id,
            'title': 'Weekly assessment',
            'assessment_type': 'WEEKLY',
            'date': '2026-03-01',
            'max_marks': 100,
        }

        own_batch_response = self.client.post(reverse('assessment-list'), data, format='json')
        other_batch_response = self.client.post(
            reverse('assessment-list'),
            {**data, 'batch': self.other_batch.id},
            format='json',
        )

        self.assertEqual(own_batch_response.status_code, 201)
        self.assertEqual(other_batch_response.status_code, 400)

    def test_trainer_can_create_results_only_for_students_enrolled_in_assigned_batch(self):
        assessment = Assessment.objects.create(
            batch=self.batch,
            title='Weekly assessment',
            date='2026-03-01',
        )
        other_assessment = Assessment.objects.create(
            batch=self.other_batch,
            title='Other batch assessment',
            date='2026-03-01',
        )
        self.client.force_authenticate(user=self.trainer)

        own_result_response = self.client.post(
            reverse('result-list'),
            {'assessment': assessment.id, 'student': self.student_one.id, 'marks': 90},
            format='json',
        )
        other_student_response = self.client.post(
            reverse('result-list'),
            {'assessment': assessment.id, 'student': self.student_two.id, 'marks': 90},
            format='json',
        )
        other_assessment_response = self.client.post(
            reverse('result-list'),
            {'assessment': other_assessment.id, 'student': self.student_two.id, 'marks': 90},
            format='json',
        )

        self.assertEqual(own_result_response.status_code, 201)
        self.assertEqual(other_student_response.status_code, 400)
        self.assertEqual(other_assessment_response.status_code, 400)

    def test_trainer_cannot_reassign_result_to_another_batch_or_student(self):
        assessment = Assessment.objects.create(
            batch=self.batch,
            title='Weekly assessment',
            date='2026-03-01',
        )
        other_assessment = Assessment.objects.create(
            batch=self.other_batch,
            title='Other batch assessment',
            date='2026-03-01',
        )
        result = AssessmentResult.objects.create(
            assessment=assessment,
            student=self.student_one,
            marks=90,
        )
        self.client.force_authenticate(user=self.trainer)

        assessment_response = self.client.patch(
            reverse('result-detail', kwargs={'pk': result.id}),
            {'assessment': other_assessment.id},
            format='json',
        )
        student_response = self.client.patch(
            reverse('result-detail', kwargs={'pk': result.id}),
            {'student': self.student_two.id},
            format='json',
        )

        self.assertEqual(assessment_response.status_code, 400)
        self.assertEqual(student_response.status_code, 400)
