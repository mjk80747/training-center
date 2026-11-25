from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.courses.models import Course, CourseModule
from apps.courses.syllabus_data import COURSE_SYLLABI


COURSE_SEED = [
    {
        'code': 'PFS',
        'name': 'Python Full Stack',
        'description': 'Python fundamentals, full stack web development, and project work.',
        'fee': 6999,
        'learning_mode': 'HYBRID',
        'skills_covered': 'Python, HTML, CSS, JavaScript, Django, APIs',
        'projects': 'Portfolio, ecommerce, dashboard',
    },
    {
        'code': 'JFS',
        'name': 'Java Full Stack',
        'description': 'Java backend, Spring Boot, UI, and scalable application design.',
        'fee': 6999,
        'learning_mode': 'HYBRID',
        'skills_covered': 'Core Java, Spring Boot, JDBC, JavaScript',
        'projects': 'Student portal, real-estate app, admin panel',
    },
    {
        'code': 'PYCORE',
        'name': 'Core Python',
        'description': 'Core Python programming, object-oriented programming, and problem solving.',
        'fee': 4999,
        'learning_mode': 'HYBRID',
        'skills_covered': 'Python, OOP, Data Structures, Problem Solving',
        'projects': 'Command-line utilities, data processing',
    },
    {
        'code': 'JCORE',
        'name': 'Core Java',
        'description': 'Core Java programming, object-oriented programming, and problem solving.',
        'fee': 4999,
        'learning_mode': 'HYBRID',
        'skills_covered': 'Java, OOP, Collections, Problem Solving',
        'projects': 'Console applications, data management',
    },
    {
        'code': 'DA',
        'name': 'Data Analytics',
        'description': 'Data wrangling, SQL, Python, Power BI, dashboards, and insights.',
        'fee': 6999,
        'learning_mode': 'HYBRID',
        'skills_covered': 'Excel, SQL, Python, Pandas, Power BI',
        'projects': 'Sales analysis, KPI dashboards, forecasting',
    },
    {
        'code': 'FED',
        'name': 'Front-End Development',
        'description': 'Responsive websites, React, API integration and UX fundamentals.',
        'fee': 3999,
        'learning_mode': 'HYBRID',
        'skills_covered': 'HTML, CSS, JavaScript, React, Git',
        'projects': 'Portfolio, e-commerce landing page, dashboard',
    },
]


class Command(BaseCommand):
    help = 'Seed the initial institute courses and complete curriculum.'

    def handle(self, *args, **options):
        with transaction.atomic():
            for course_data in COURSE_SEED:
                syllabus = COURSE_SYLLABI[course_data['code']]
                course, created = Course.objects.get_or_create(
                    code=course_data['code'],
                    defaults={
                        'name': course_data['name'],
                        'description': course_data['description'],
                        'duration_months': settings.COURSE_DEFAULT_DURATIONS_MONTHS[course_data['code']],
                        'fee': course_data['fee'],
                        'learning_mode': course_data['learning_mode'],
                        'level': syllabus['level'],
                        'eligibility': syllabus['eligibility'],
                        'skills_covered': course_data['skills_covered'],
                        'learning_objectives': syllabus['learning_objectives'],
                        'learning_outcomes': syllabus['learning_outcomes'],
                        'career_opportunities': syllabus['career_opportunities'],
                        'projects': course_data['projects'],
                        'project_details': syllabus['project_details'],
                        'status': 'ACTIVE',
                        'total_modules': len(syllabus['modules']),
                    },
                )
                if not created:
                    course.level = syllabus['level']
                    course.eligibility = syllabus['eligibility']
                    course.learning_objectives = syllabus['learning_objectives']
                    course.learning_outcomes = syllabus['learning_outcomes']
                    course.career_opportunities = syllabus['career_opportunities']
                    course.project_details = syllabus['project_details']
                    course.total_modules = len(syllabus['modules'])
                    course.save(update_fields=[
                        'level',
                        'eligibility',
                        'learning_objectives',
                        'learning_outcomes',
                        'career_opportunities',
                        'project_details',
                        'total_modules',
                        'updated_at',
                    ])

                for order, module_data in enumerate(syllabus['modules'], start=1):
                    topics = self._build_topics(module_data)
                    topic_names = module_data['topics']
                    objectives = [
                        f'Explain the purpose and key concepts of {module_data["title"]}.',
                        f'Apply {", ".join(topic_names[:3])} to the module exercise.',
                        f'Test the implementation and explain its use in {module_data["real_world_application"]}',
                    ]
                    exercise = module_data['practical_exercise']
                    duration_hours = max(4, ((len(topic_names) + 2) // 3) * 2)

                    CourseModule.objects.update_or_create(
                        course=course,
                        order=order,
                        defaults={
                            'title': module_data['title'],
                            'description': module_data['focus'],
                            'duration_hours': duration_hours,
                            'learning_objectives': objectives,
                            'topics': topics,
                            'practical_exercises': [exercise],
                            'assignment': f'Submit a tested deliverable: {exercise}',
                            'completion_criteria': (
                                'Demonstrate the module objectives in a working deliverable, '
                                'test representative normal and edge cases, and explain the design choices.'
                            ),
                        },
                    )

                CourseModule.objects.filter(course=course, order__gt=len(syllabus['modules'])).delete()
                self.stdout.write(
                    self.style.SUCCESS(
                        f'Processed {course.code}: {len(syllabus["modules"])} modules, '
                        f'{sum(len(module_data["topics"]) for module_data in syllabus["modules"])} topics'
                    )
                )

    @staticmethod
    def _build_topics(module_data):
        lesson = module_data['focus']
        exercise = module_data['practical_exercise']
        application = module_data['real_world_application']
        topics = []

        for title in module_data['topics']:
            subtopics = [
                part.strip()[:1].upper() + part.strip()[1:]
                for part in title.replace(' and ', '|').replace(', ', '|').split('|')
                if part.strip()
            ]
            if len(subtopics) == 1:
                subtopics.extend([
                    f'{title}: core behavior and terminology',
                    f'{title}: validation, edge cases, and testing',
                ])

            topics.append({
                'title': title,
                'explanation': (
                    f'{title} is studied as part of this module: {lesson} '
                    f'Learners examine how it behaves, where it is useful, and how to verify it through practice.'
                ),
                'subtopics': subtopics,
                'examples': [f'{exercise} Focus the implementation on the {title.lower()} concepts.'],
                'applications': [application],
                'exercises': [f'Apply {title} to the module exercise and record test cases for normal and boundary inputs.'],
                'interview_questions': [
                    f'Explain {title}, describe an important behavior or trade-off, and give a practical use case.'
                ],
            })

        return topics
