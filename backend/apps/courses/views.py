from django.db.models import Prefetch
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, viewsets

from apps.accounts.permissions import IsAuthenticatedCourseRead

from .models import Course, CourseModule
from .serializers import CourseListSerializer, CourseModuleSerializer, CourseSerializer


class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all()
    permission_classes = [IsAuthenticatedCourseRead]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['code', 'status', 'learning_mode']
    search_fields = ['name', 'code', 'description']
    ordering_fields = ['code', 'fee', 'duration_months']
    ordering = ['code']

    def get_queryset(self):
        if self.action == 'list' and not self.request.query_params.get('code'):
            module_fields = ('id', 'course_id', 'title', 'description', 'order', 'duration_hours')
            modules = CourseModule.objects.only(*module_fields)
            return Course.objects.prefetch_related(Prefetch('modules', queryset=modules))
        modules = CourseModule.objects.select_related('course')
        return Course.objects.prefetch_related(Prefetch('modules', queryset=modules))

    def get_serializer_class(self):
        if self.action == 'list' and not self.request.query_params.get('code'):
            return CourseListSerializer
        return CourseSerializer


class CourseModuleViewSet(viewsets.ModelViewSet):
    queryset = CourseModule.objects.select_related('course').all()
    serializer_class = CourseModuleSerializer
    permission_classes = [IsAuthenticatedCourseRead]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['course']
    search_fields = ['title']
    ordering_fields = ['order']
