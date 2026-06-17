from rest_framework import viewsets, status, filters
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly, AllowAny
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.auth import authenticate
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.core.cache import cache
from django.conf import settings
import random
import string
import uuid
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.template.loader import render_to_string
from django.utils.html import strip_tags
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from .serializers import (
    UserSerializer,
    PasswordResetRequestSerializer,
    PasswordResetVerifySerializer,
    PasswordResetCompleteSerializer,
    EmailVerificationRequestSerializer,
    EmailVerificationConfirmSerializer,
    EmailTokenObtainPairSerializer,
    )
from apps.users.models import (
    User
)
from apps.users.permissions import IsOwnerOrAdmin

class UserViewSet(viewsets.ModelViewSet):
    """
    ViewSet for User model
    Users can view and update their own profile
    Staff and admins can view all users
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['username', 'email', 'first_name', 'last_name']
    ordering_fields = ['username', 'email', 'first_name', 'last_name', 'date_joined']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            # Staff can view all users, regular users need authentication
            permission_classes = [IsAuthenticated]
        elif self.action == 'create':
            # Anyone can create an account (registration)
            permission_classes = []
        else:  # update, partial_update, destroy
            permission_classes = [IsAuthenticated, IsOwnerOrAdmin]
        return [permission() for permission in permission_classes]

    def get_queryset(self):
        """
        Return all users for staff/admin
        Return only self for regular users
        """
        user = self.request.user
        if user.is_staff or user.is_superuser:
            return User.objects.all()
        return User.objects.filter(id=user.id)

    @action(detail=False, methods=['get'])
    def me(self, request):
        """
        Get current user's profile
        """
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    @action(detail=False, methods=['put', 'patch'], parser_classes=[MultiPartParser, FormParser])
    def update_me(self, request):
        """
        Update current user's profile
        """
        partial = request.method == 'PATCH'
        serializer = self.get_serializer(
            request.user, data=request.data, partial=partial
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    @action(detail=False, methods=['delete'])
    def delete_me(self, request):
        """
        Delete current user's account
        """
        request.user.delete()
        return Response(
            {"detail": "Account deleted successfully."},
            status=status.HTTP_204_NO_CONTENT
        )

    @action(detail=False, methods=['post'])
    def change_password(self, request):
        """
        Change current user's password
        """
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')

        if not old_password or not new_password:
            return Response(
                {"detail": "Both old_password and new_password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not request.user.check_password(old_password):
            return Response(
                {"detail": "Old password is incorrect."},
                status=status.HTTP_400_BAD_REQUEST
            )

        request.user.set_password(new_password)
        request.user.save()
        return Response(
            {"detail": "Password changed successfully."},
            status=status.HTTP_200_OK
        )
class PasswordResetRequestView(APIView):
    """
    Request a password reset email.
    Send a password reset email to the user. Returns success even if email doesn't exist (security).
    """
    permission_classes = [AllowAny]
    serializer_class = PasswordResetRequestSerializer

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"error": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        email = serializer.validated_data['email']

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Don't reveal if email exists or not (security) <3
            return Response(
                {"message": "If an account with this email exists, a reset code has been sent."},
                status=status.HTTP_200_OK
            )

        # Generate 4-digit numeric code <3
        code = ''.join(random.choices(string.digits, k=4))
        
        # Store code in cache for 10 minutes (600 seconds) <3
        cache.set(f"password_reset_{email}", code, timeout=600)

        # Send email <3
        context = {
            'user': user,
            'reset_code': code,
            'expiry_minutes': 10
        }
        
        html_message = render_to_string('reset-password.html', context)
        plain_message = strip_tags(html_message)
        
        send_mail(
            subject="Password Reset Code - Dentist App",
            message=plain_message,
            from_email=settings.EMAIL_HOST_USER,
            recipient_list=[user.email],
            fail_silently=False,
            html_message=html_message
        )

        return Response(
            {"message": "If an account with this email exists, a reset code has been sent."},
            status=status.HTTP_200_OK
        )


class PasswordResetVerifyView(APIView):
    """
    Step 2: Verify the 4-digit OTP.
    Returns a temporary reset_token if valid.
    """
    permission_classes = [AllowAny]
    serializer_class = PasswordResetVerifySerializer

    def post(self, request):
        serializer = PasswordResetVerifySerializer(data=request.data)
        if not serializer.is_valid():
            return Response({"error": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        email = serializer.validated_data['email']
        code = serializer.validated_data['code']

        cached_code = cache.get(f"password_reset_{email}")
        if not cached_code or cached_code != code:
            return Response({"error": "Invalid or expired reset code."}, status=status.HTTP_400_BAD_REQUEST)

        # Generate temporary token for step 2 <3
        reset_token = str(uuid.uuid4())
        cache.set(f"password_reset_token_{email}", reset_token, timeout=600) # 10 minutes

        return Response({
            "message": "OTP verified successfully.",
            "reset_token": reset_token
        }, status=status.HTTP_200_OK)

class PasswordResetCompleteView(APIView):
    """
    Step 3: Set new password using the temporary reset_token.
    """
    permission_classes = [AllowAny]
    serializer_class = PasswordResetCompleteSerializer

    def post(self, request):
        serializer = PasswordResetCompleteSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({"error": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        email = serializer.validated_data['email']
        reset_token = serializer.validated_data['reset_token']
        new_password = serializer.validated_data['new_password']

        cached_token = cache.get(f"password_reset_token_{email}")
        if not cached_token or cached_token != reset_token:
            return Response({"error": "Invalid or expired reset token. Please verify OTP again."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(email=email)
            user.set_password(new_password)
            user.save()
            
            # Cleanup <3
            cache.delete(f"password_reset_{email}")
            cache.delete(f"password_reset_token_{email}")
            
            return Response({"message": "Password has been reset successfully."}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({"error": "User not found."}, status=status.HTTP_404_NOT_FOUND)

class EmailVerificationRequestView(APIView):
    """
    Request an email verification email.
    Send an email verification link to the user.
    """
    permission_classes = [AllowAny]
    serializer_class = EmailVerificationRequestSerializer
    def post(self, request):
        serializer = EmailVerificationRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"error": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )
        email = serializer.validated_data['email']
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {"message": "If an account with this email exists, a verification code has been sent."},
                status=status.HTTP_200_OK
                )
        
        # Generate 4-digit code <3
        code = ''.join(random.choices(string.digits, k=4))
        
        # Store code in cache for 1 hour (3600 seconds) <3
        cache.set(f"email_verification_{email}", code, timeout=3600)
        
        context = {
            'user': user,
            'verification_code': code,
            'expiry_hours': 1
        }
        
        html_message = render_to_string('email-verification.html', context)
        plain_message = strip_tags(html_message)

        send_mail(
            subject="Email Verification Code - Dentist App",
            message=plain_message,
            from_email=settings.EMAIL_HOST_USER,
            recipient_list=[user.email],
            fail_silently=False,
            html_message=html_message
        )
        return Response(
            {"message": "If an account with this email exists, a verification code has been sent."},
            status=status.HTTP_200_OK
        )

class EmailVerificationConfirmView(APIView):
    """
    Confirm email verification with token.
    Verify the user's email using the uid and token received via email.
    """
    permission_classes = [AllowAny]
    serializer_class = EmailVerificationConfirmSerializer
    
    def post(self, request):
        serializer = EmailVerificationConfirmSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"error": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        email = serializer.validated_data['email']
        code = serializer.validated_data['code']

        # Retrieve code from cache <3
        cached_code = cache.get(f"email_verification_{email}")

        if not cached_code or cached_code != code:
            return Response(
                {"error": "Invalid or expired verification code."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {"error": "User with this email does not exist."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if user.is_email_verified:
            return Response(
                {"message": "Email already verified."},
                status=status.HTTP_200_OK
            )

        # Verify email <3
        user.is_email_verified = True
        user.save()
        
        # Delete code from cache to prevent reuse <3
        cache.delete(f"email_verification_{email}")

        return Response(
            {"message": "Email has been verified successfully."},
            status=status.HTTP_200_OK
        )


class CookieTokenObtainPairView(TokenObtainPairView):
    """
    Login with email or username and keys tokens in HttpOnly cookies.
    """
    serializer_class = EmailTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        
        if response.status_code == 200:
            access_token = response.data.get('access')
            refresh_token = response.data.get('refresh')
            
            response.set_cookie(
                'access_token',
                access_token,
                max_age=settings.SIMPLE_JWT['ACCESS_TOKEN_LIFETIME'].total_seconds(),
                httponly=True,
                samesite='Lax',
                secure=False, 
            )

            response.set_cookie(
                'refresh_token',
                refresh_token,
                max_age=settings.SIMPLE_JWT['REFRESH_TOKEN_LIFETIME'].total_seconds(),
                httponly=True,
                samesite='Lax',
                secure=False, 
            )
            

        return response


class CookieTokenRefreshView(TokenRefreshView):
    """
    Refresh access token using refresh token from cookie.
    """
    def post(self, request, *args, **kwargs):
        if 'refresh' not in request.data and 'refresh_token' in request.COOKIES:
            request.data['refresh'] = request.COOKIES['refresh_token']
        
        try:
            response = super().post(request, *args, **kwargs)
        except (InvalidToken, TokenError) as e:
            return Response({"detail": str(e)}, status=status.HTTP_401_UNAUTHORIZED)

        if response.status_code == 200:
            access_token = response.data.get('access')
            
            response.set_cookie(
                'access_token',
                access_token,
                max_age=settings.SIMPLE_JWT['ACCESS_TOKEN_LIFETIME'].total_seconds(),
                httponly=True,
                samesite='Lax',
                secure=False, 
            )

            if 'refresh' in response.data:
                refresh_token = response.data.get('refresh')
                response.set_cookie(
                    'refresh_token',
                    refresh_token,
                    max_age=settings.SIMPLE_JWT['REFRESH_TOKEN_LIFETIME'].total_seconds(),
                    httponly=True,
                    samesite='Lax',
                    secure=False, 
                )

        return response


class LogoutView(APIView):
    """
    Logout by clearing cookies.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        response = Response({"detail": "Successfully logged out."}, status=status.HTTP_200_OK)
        response.delete_cookie('access_token')
        response.delete_cookie('refresh_token')
        return response


class EmailTokenObtainPairView(TokenObtainPairView):
    """
    Login with email or username.
    Takes email (or username) and password, returns JWT access and refresh tokens.
    DEPRECATED: Use CookieTokenObtainPairView instead.
    """
    serializer_class = EmailTokenObtainPairSerializer