from django.urls import reverse
from rest_framework.test import APITestCase

from apps.accounts.models import User
from apps.courses.models import Course
from apps.students.models import StudentProfile
from .models import Batch, Enrolment


class BatchApiTests(APITestCase):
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
            max_students=1,
        )
        self.student_user = User.objects.create_user(
            email='student@example.com',
            password='Student@123',
            full_name='Student User',
            mobile='4567891230',
            role=User.ROLE_STUDENT,
        )
        self.student = StudentProfile.objects.create(
            user=self.student_user,
            student_code='STU-2026-0001',
        )

    def test_batch_list(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.get(reverse('batch-list'))
        self.assertEqual(response.status_code, 200)
        self.assertGreaterEqual(response.data['count'], 1)
        batch_data = next(item for item in response.data['results'] if item['id'] == self.batch.id)
        self.assertEqual(batch_data['course_name'], self.course.name)
        self.assertEqual(batch_data['trainer_name'], 'Unassigned')
        self.assertEqual(batch_data['class_days'], 'Mon-Fri')
        self.assertEqual(batch_data['start_time'], '18:30:00')

    def test_batch_list_query_count_does_not_grow_with_batch_count(self):
        self.client.force_authenticate(user=self.admin)
        Enrolment.objects.create(
            student=self.student,
            batch=self.batch,
            course=self.course,
        )

        with self.assertNumQueries(2):
            one_batch_response = self.client.get(reverse('batch-list'))

        for index in range(2, 6):
            Batch.objects.create(
                batch_code=f'PFS-00{index}',
                course=self.course,
                name=f'Python Batch {index}',
                start_date='2026-01-01',
                end_date='2026-05-01',
                start_time='18:30:00',
                end_time='20:30:00',
            )

        with self.assertNumQueries(2):
            several_batches_response = self.client.get(reverse('batch-list'))

        self.assertEqual(one_batch_response.status_code, 200)
        self.assertEqual(several_batches_response.status_code, 200)
        self.assertEqual(several_batches_response.data['count'], 5)
        batch_data = next(
            item for item in several_batches_response.data['results']
            if item['id'] == self.batch.id
        )
        self.assertEqual(batch_data['enrolled_students'], 1)

    def test_student_cannot_view_batch_roster(self):
        Enrolment.objects.create(
            student=self.student,
            batch=self.batch,
            course=self.course,
        )
        self.client.force_authenticate(user=self.student_user)

        response = self.client.get(reverse('batch-students', args=[self.batch.id]))

        self.assertEqual(response.status_code, 403)

    def test_assigned_trainer_can_view_batch_roster(self):
        trainer = User.objects.create_user(
            email='trainer@example.com',
            password='Trainer@123',
            full_name='Trainer User',
            role=User.ROLE_TRAINER,
        )
        self.batch.trainer = trainer
        self.batch.save(update_fields=['trainer'])
        self.client.force_authenticate(user=trainer)

        response = self.client.get(reverse('batch-students', args=[self.batch.id]))

        self.assertEqual(response.status_code, 200)

    def test_trainer_cannot_view_another_trainers_batch_roster(self):
        assigned_trainer = User.objects.create_user(
            email='assigned@example.com',
            password='Trainer@123',
            role=User.ROLE_TRAINER,
        )
        other_trainer = User.objects.create_user(
            email='other@example.com',
            password='Trainer@123',
            role=User.ROLE_TRAINER,
        )
        self.batch.trainer = assigned_trainer
        self.batch.save(update_fields=['trainer'])
        Batch.objects.create(
            batch_code='PFS-002',
            course=self.course,
            name='Python Batch 2',
            start_date='2026-01-01',
            end_date='2026-05-01',
            start_time='18:30:00',
            end_time='20:30:00',
            trainer=other_trainer,
        )
        self.client.force_authenticate(user=other_trainer)

        response = self.client.get(reverse('batch-students', args=[self.batch.id]))

        self.assertEqual(response.status_code, 403)

    def test_admin_and_staff_can_view_batch_roster(self):
        counsellor = User.objects.create_user(
            email='counsellor@example.com',
            password='Counsellor@123',
            role=User.ROLE_COUNSELLOR,
        )
        staff = User.objects.create_user(
            email='staff@example.com',
            password='Staff@123',
            role=User.ROLE_STUDENT,
            is_staff=True,
        )

        for user in (self.admin, counsellor, staff):
            with self.subTest(role=user.role, is_staff=user.is_staff):
                self.client.force_authenticate(user=user)
                response = self.client.get(
                    reverse('batch-students', args=[self.batch.id])
                )
                self.assertEqual(response.status_code, 200)

    def test_batch_list_includes_assigned_trainer_name(self):
        trainer = User.objects.create_user(
            email='trainer@example.com',
            password='Trainer@123',
            full_name='Trainer User',
            mobile='8888888888',
            role=User.ROLE_TRAINER,
        )
        self.batch.trainer = trainer
        self.batch.save(update_fields=['trainer'])
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(reverse('batch-list'))

        self.assertEqual(response.status_code, 200)
        batch_data = next(item for item in response.data['results'] if item['id'] == self.batch.id)
        self.assertEqual(batch_data['trainer_name'], trainer.full_name)

    def test_batch_capacity_rejects_overflow(self):
        self.client.force_authenticate(user=self.admin)
        Enrolment.objects.create(student=self.student, batch=self.batch, course=self.course, course_fee=self.course.fee, final_fee=self.course.fee)
        response = self.client.post(reverse('batch-enrol-student', args=[self.batch.id]), {'student_id': self.student.id, 'discount': '0'}, format='json')
        self.assertEqual(response.status_code, 400)
