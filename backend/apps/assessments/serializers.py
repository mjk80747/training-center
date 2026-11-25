from rest_framework import serializers

from apps.accounts.models import User

from .models import Assessment, AssessmentResult


class AssessmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Assessment
        fields = ('id', 'batch', 'title', 'assessment_type', 'date', 'max_marks', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate_batch(self, batch):
        request = self.context.get('request')
        if (
            request is not None
            and request.user.role == User.ROLE_TRAINER
            and batch.trainer_id != request.user.pk
        ):
            raise serializers.ValidationError('You can only manage assessments for your assigned batches.')
        return batch


class AssessmentResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = AssessmentResult
        fields = ('id', 'assessment', 'student', 'marks', 'remarks', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate(self, attrs):
        assessment = attrs.get('assessment', getattr(self.instance, 'assessment', None))
        student = attrs.get('student', getattr(self.instance, 'student', None))
        request = self.context.get('request')

        if (
            request is not None
            and request.user.role == User.ROLE_TRAINER
            and assessment.batch.trainer_id != request.user.pk
        ):
            raise serializers.ValidationError({
                'assessment': 'You can only manage results for assessments in your assigned batches.',
            })

        if assessment is not None and student is not None:
            is_enrolled = student.enrolments.filter(batch_id=assessment.batch_id).exists()
            if not is_enrolled:
                raise serializers.ValidationError({
                    'student': 'The student must be enrolled in the assessment batch.',
                })

        return attrs
