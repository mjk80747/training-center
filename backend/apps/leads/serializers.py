from rest_framework import serializers

from apps.accounts.models import User

from .models import FollowUp, Lead, LeadSource


class LeadSourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeadSource
        fields = ('id', 'name')


class FollowUpSerializer(serializers.ModelSerializer):
    class Meta:
        model = FollowUp
        fields = ('id', 'lead', 'note', 'follow_up_date', 'created_by', 'created_at')
        read_only_fields = ('id', 'created_by', 'created_at')


class LeadSerializer(serializers.ModelSerializer):
    source_name = serializers.CharField(source='source.name', read_only=True)

    class Meta:
        model = Lead
        fields = (
            'id', 'name', 'mobile', 'email', 'college_name', 'branch', 'current_year', 'interested_course',
            'preferred_timing', 'learning_mode', 'message', 'source', 'source_name', 'assigned_to',
            'status', 'next_follow_up_date', 'converted_student', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'converted_student', 'created_at', 'updated_at')


class LeadConversionSerializer(serializers.Serializer):
    email = serializers.EmailField()
    full_name = serializers.CharField(max_length=255, required=False)
    city = serializers.CharField(max_length=100, required=False, allow_blank=True)

    def validate_email(self, value):
        email = User.objects.normalize_email(value.strip()).lower()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return email

    def validate(self, attrs):
        if 'password' in self.initial_data:
            raise serializers.ValidationError({
                'password': (
                    'Passwords cannot be set during conversion. Verify the email, then use Forgot Password to create one.'
                ),
            })
        return attrs
