from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet,

    PasswordResetRequestView,
    PasswordResetVerifyView,
    PasswordResetCompleteView,
    EmailVerificationRequestView,
    EmailVerificationConfirmView,
    CookieTokenObtainPairView,
    CookieTokenRefreshView,
    LogoutView,
    )

router = DefaultRouter()
router.register('users', UserViewSet)


urlpatterns = [
    path('', include(router.urls)),
    path('password-reset/', PasswordResetRequestView.as_view(), name='password_reset_request'),
    path('password-reset/verify/', PasswordResetVerifyView.as_view(), name='password_reset_verify'),
    path('password-reset/complete/', PasswordResetCompleteView.as_view(), name='password_reset_complete'),
    path('verify-email/', EmailVerificationRequestView.as_view(), name='email_verification_request'),
    path('verify-email/confirm/', EmailVerificationConfirmView.as_view(), name='email_verification_confirm'),
    path('login/', CookieTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('refresh/', CookieTokenRefreshView.as_view(), name='token_refresh'),
    path('logout/', LogoutView.as_view(), name='token_logout'),
]
