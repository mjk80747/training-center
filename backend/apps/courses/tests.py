from django.core.management import call_command
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework.test import APITestCase

from apps.accounts.models import User
from .models import Course, CourseModule


class SeedCoursesCommandTests(TestCase):
    @override_settings(COURSE_DEFAULT_DURATIONS_MONTHS={
        'PFS': 6, 'JFS': 7, 'PYCORE': 3, 'JCORE': 4, 'DA': 8, 'FED': 9,
    })
    def test_seed_uses_configured_course_durations(self):
        call_command('seed_courses', verbosity=0)

        self.assertEqual(Course.objects.get(code='PFS').duration_months, 6)
        self.assertEqual(Course.objects.get(code='JFS').duration_months, 7)
        self.assertEqual(Course.objects.get(code='PYCORE').duration_months, 3)
        self.assertEqual(Course.objects.get(code='JCORE').duration_months, 4)
        self.assertEqual(Course.objects.get(code='DA').duration_months, 8)
        self.assertEqual(Course.objects.get(code='FED').duration_months, 9)

    def test_seed_preserves_existing_course_fee(self):
        Course.objects.create(code='PFS', name='Python Full Stack', fee=24999)
        call_command('seed_courses', verbosity=0)

        self.assertEqual(Course.objects.get(code='PFS').fee, 24999)
        self.assertEqual(Course.objects.get(code='JFS').fee, 6999)

    def test_seed_updates_existing_syllabus_and_counts(self):
        course = Course.objects.create(code='PYCORE', name='Core Python', total_modules=1)
        old_module = CourseModule.objects.create(course=course, title='Old module', order=1)
        course_id = course.id

        call_command('seed_courses', verbosity=0)

        course.refresh_from_db()
        self.assertEqual(course.total_modules, 14)
        self.assertEqual(course.modules.count(), 14)
        self.assertEqual(course.id, course_id)
        self.assertEqual(course.modules.get(order=1).id, old_module.id)
        self.assertEqual(course.modules.first().title, 'Introduction to Python')
        self.assertEqual(len(course.modules.first().topics), 8)

    def test_seed_populates_every_requested_course_module_and_topic(self):
        call_command('seed_courses', verbosity=0)

        expected_module_counts = {
            'PYCORE': 14,
            'JCORE': 14,
            'FED': 11,
            'PFS': 11,
            'JFS': 12,
            'DA': 12,
        }
        expected_project_counts = {
            'PYCORE': 9,
            'JCORE': 7,
            'FED': 10,
            'PFS': 10,
            'JFS': 10,
            'DA': 10,
        }
        required_topic_fields = {
            'title',
            'explanation',
            'subtopics',
            'examples',
            'applications',
            'exercises',
            'interview_questions',
        }

        self.assertEqual(Course.objects.count(), 6)
        for code, expected_count in expected_module_counts.items():
            course = Course.objects.get(code=code)
            modules = list(course.modules.all())
            self.assertEqual(course.total_modules, expected_count)
            self.assertEqual(len(modules), expected_count)
            self.assertTrue(course.learning_objectives)
            self.assertTrue(course.learning_outcomes)
            self.assertTrue(course.career_opportunities)
            self.assertTrue(course.project_details)
            self.assertEqual(len(course.project_details), expected_project_counts[code])

            for curriculum_module in modules:
                self.assertTrue(curriculum_module.description)
                self.assertTrue(curriculum_module.learning_objectives)
                self.assertTrue(curriculum_module.practical_exercises)
                self.assertTrue(curriculum_module.assignment)
                self.assertTrue(curriculum_module.completion_criteria)
                self.assertTrue(curriculum_module.topics)
                for topic in curriculum_module.topics:
                    self.assertTrue(required_topic_fields.issubset(topic))
                    self.assertTrue(topic['explanation'])
                    for field in required_topic_fields - {'title', 'explanation'}:
                        self.assertTrue(topic[field])


class CourseApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            email='admin@example.com',
            password='Admin@123',
            full_name='Admin User',
            mobile='9999999999',
            role=User.ROLE_ADMIN,
        )
        self.client.force_authenticate(user=self.admin)

    def test_course_list(self):
        call_command('seed_courses', verbosity=0)
        response = self.client.get(reverse('course-list'))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 6)
        self.assertNotIn('topics', response.data['results'][0]['modules'][0])

    def test_filtered_course_response_includes_detailed_syllabus(self):
        call_command('seed_courses', verbosity=0)

        response = self.client.get(reverse('course-list'), {'code': 'PYCORE'})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data['results']), 1)
        course_data = response.data['results'][0]
        self.assertEqual(course_data['total_modules'], 14)
        first_module = course_data['modules'][0]
        self.assertEqual(first_module['total_topics'], 8)
        self.assertIn('explanation', first_module['topics'][0])
        self.assertIn('interview_questions', first_module['topics'][0])

    def test_course_module_rejects_incomplete_topic_details(self):
        course = Course.objects.create(code='PFS', name='Python Full Stack')

        response = self.client.post(
            reverse('course-module-list'),
            {
                'course': course.id,
                'title': 'Invalid syllabus module',
                'order': 1,
                'topics': [{'title': 'Missing lesson details'}],
            },
            format='json',
        )

        self.assertEqual(response.status_code, 400)
