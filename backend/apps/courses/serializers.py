from rest_framework import serializers

from .models import Course, CourseModule


class CourseModuleSerializer(serializers.ModelSerializer):
    total_topics = serializers.SerializerMethodField()

    class Meta:
        model = CourseModule
        fields = (
            'id', 'course', 'title', 'description', 'order', 'duration_hours',
            'learning_objectives', 'topics', 'total_topics', 'practical_exercises',
            'assignment', 'completion_criteria',
        )

    def get_total_topics(self, instance):
        return len(instance.topics)

    def validate_learning_objectives(self, value):
        return self._validate_text_list(value, 'learning_objectives')

    def validate_practical_exercises(self, value):
        return self._validate_text_list(value, 'practical_exercises')

    @staticmethod
    def _validate_text_list(value, field_name):
        if not isinstance(value, list) or not value or not all(
            isinstance(item, str) and item.strip() for item in value
        ):
            raise serializers.ValidationError(f'{field_name} must be a non-empty list of non-empty strings.')
        return value

    def validate_topics(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError('topics must be a list.')

        required_fields = {
            'title',
            'explanation',
            'subtopics',
            'examples',
            'applications',
            'exercises',
            'interview_questions',
        }
        for index, topic in enumerate(value):
            if not isinstance(topic, dict) or not required_fields.issubset(topic):
                raise serializers.ValidationError(
                    f'Topic {index + 1} must include {", ".join(sorted(required_fields))}.'
                )
            if not isinstance(topic['title'], str) or not topic['title'].strip():
                raise serializers.ValidationError(f'Topic {index + 1} must have a title.')
            if not isinstance(topic['explanation'], str) or not topic['explanation'].strip():
                raise serializers.ValidationError(f'Topic {index + 1} must have an explanation.')
            for field_name in required_fields - {'title', 'explanation'}:
                self._validate_text_list(topic[field_name], field_name)
        return value


class CourseModuleSummarySerializer(serializers.ModelSerializer):
    course = serializers.IntegerField(read_only=True, source='course_id')

    class Meta:
        model = CourseModule
        fields = ('id', 'course', 'title', 'description', 'order', 'duration_hours')


class CourseSerializer(serializers.ModelSerializer):
    modules = CourseModuleSerializer(many=True, read_only=True)
    total_modules = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = (
            'id', 'code', 'name', 'description', 'image', 'duration_months',
            'total_modules', 'fee', 'learning_mode', 'level', 'eligibility', 'skills_covered',
            'learning_objectives', 'learning_outcomes', 'career_opportunities',
            'projects', 'project_details', 'certification_details', 'placement_support',
            'status', 'modules'
        )

    def get_total_modules(self, instance):
        return len(instance.modules.all())

    def validate_learning_objectives(self, value):
        return self._validate_text_list(value, 'learning_objectives')

    def validate_learning_outcomes(self, value):
        return self._validate_text_list(value, 'learning_outcomes')

    def validate_career_opportunities(self, value):
        return self._validate_text_list(value, 'career_opportunities')

    def validate_project_details(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError('project_details must be a list.')
        required_fields = {'title', 'description', 'technologies', 'features', 'skills_learned'}
        for index, project in enumerate(value):
            if not isinstance(project, dict) or not required_fields.issubset(project):
                raise serializers.ValidationError(
                    f'Project {index + 1} must include {", ".join(sorted(required_fields))}.'
                )
            for field_name in ('title', 'description'):
                if not isinstance(project[field_name], str) or not project[field_name].strip():
                    raise serializers.ValidationError(f'Project {index + 1} must have a non-empty {field_name}.')
            for field_name in ('technologies', 'features', 'skills_learned'):
                field_value = project[field_name]
                if not isinstance(field_value, list) or not field_value or not all(
                    isinstance(item, str) and item.strip() for item in field_value
                ):
                    raise serializers.ValidationError(
                        f'Project {index + 1} {field_name} must be a non-empty list of non-empty strings.'
                    )
        return value

    @staticmethod
    def _validate_text_list(value, field_name):
        if not isinstance(value, list) or not value or not all(
            isinstance(item, str) and item.strip() for item in value
        ):
            raise serializers.ValidationError(f'{field_name} must be a non-empty list of non-empty strings.')
        return value


class CourseListSerializer(CourseSerializer):
    modules = CourseModuleSummarySerializer(many=True, read_only=True)
