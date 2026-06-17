from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import authenticate
from apps.users.models import User


def _is_external_file(file_field):
    name = getattr(file_field, "name", "") or ""
    return name.startswith(("http://", "https://"))


def _file_url(file_field):
    if not file_field:
        return None
    if _is_external_file(file_field):
        return file_field.name
    return file_field.url


class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, required=False, style={"input_type": "password"}
    )
    profile_picture_url = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "phone_number",
            "profile_picture",
            "profile_picture_url",
            "password",
            "is_staff",
            "is_active",
            "is_email_verified",
            "date_joined",
        ]
        read_only_fields = ["id", "date_joined"]
        extra_kwargs = {"password": {"write_only": True}}

    def get_profile_picture_url(self, obj):
        return _file_url(obj.profile_picture)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if _is_external_file(instance.profile_picture):
            data["profile_picture"] = instance.profile_picture.name
        return data

    def validate_username(self, value):
        if value and not value.isalpha() and (len(value) > 255 or len(value) < 2):
            raise serializers.ValidationError(
                "Name must contain only letters and be between 2 and 255 characters long."
            )
        return value

    def validate_phone_number(self, value):
        if value and (not value.isdigit() or len(value) != 11):
            raise serializers.ValidationError(
                "Phone number must contain only digits and be 11 characters long."
            )
        return value

    def validate_password(self, value):
        if value:
            if len(value) < 8:
                raise serializers.ValidationError(
                    "Password must be at least 8 characters long."
                )
            if not any(char.isdigit() for char in value):
                raise serializers.ValidationError(
                    "Password must contain at least one digit."
                )
            if not any(char.isalpha() for char in value):
                raise serializers.ValidationError(
                    "Password must contain at least one letter."
                )
        return value

    def create(self, validated_data):
        """
        Create a new user with properly hashed password
        """
        password = validated_data.pop("password", None)
        user = User(**validated_data)

        if password:
            user.set_password(password)  # This hashes the password <3
        else:
            # Generate a random password if none provided <3
            user.set_unusable_password()

        user.save()
        return user

    def update(self, instance, validated_data):
        """
        Update user and properly hash password if provided
        """
        password = validated_data.pop("password", None)

        # Update other fields <3
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        # Only update password if provided <3
        if password:
            instance.set_password(password)  # This hashes the password <3

        instance.save()
        return instance


class PasswordResetRequestSerializer(serializers.Serializer):
    """
    Serializer for requesting a password reset email.
    Send a password reset email to the user.
    """

    email = serializers.EmailField(help_text="User's email address")


class PasswordResetVerifySerializer(serializers.Serializer):
    """
    Serializer for verifying a password reset OTP.
    """

    email = serializers.EmailField()
    code = serializers.CharField(max_length=4, min_length=4)

    def validate_code(self, value):
        if not value.isdigit():
            raise serializers.ValidationError("Code must be numeric.")
        return value


class PasswordResetCompleteSerializer(serializers.Serializer):
    """
    Serializer for completing a password reset after OTP verification.
    Uses a temporary reset_token.
    """

    email = serializers.EmailField()
    reset_token = serializers.CharField()
    new_password = serializers.CharField(
        style={"input_type": "password"}, write_only=True
    )
    confirm_password = serializers.CharField(
        style={"input_type": "password"}, write_only=True
    )

    def validate(self, data):
        if data["new_password"] != data["confirm_password"]:
            raise serializers.ValidationError(
                {"confirm_password": "Passwords do not match."}
            )
        return data


class EmailVerificationRequestSerializer(serializers.Serializer):
    """
    Serializer for requesting email verification.
    Send an email verification link to the user.
    """

    email = serializers.EmailField(help_text="User's email address to verify")


class EmailVerificationConfirmSerializer(serializers.Serializer):
    """
    Serializer for confirming email verification.
    Verify the user's email using the email and 4-digit code received via email.
    """

    email = serializers.EmailField(help_text="User's email address to verify")
    code = serializers.CharField(
        max_length=4, min_length=4, help_text="4-digit verification code from email"
    )

    def validate_code(self, value):
        if not value.isdigit():
            raise serializers.ValidationError("Code must be numeric.")
        return value


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Custom token serializer that allows login with email or username.
    Replaces the default 'username' field with 'email' for better UX.
    """

    username_field = "email"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Replace 'username' field with 'email' in the serializer <3
        self.fields["email"] = serializers.CharField(
            help_text="User's email address or username"
        )
        # Remove the default username field if it exists <3
        self.fields.pop("username", None)

    def validate(self, attrs):
        # Get credentials <3
        email_or_username = attrs.get("email")
        password = attrs.get("password")

        if not email_or_username or not password:
            raise serializers.ValidationError('Must include "email" and "password".')

        # Authenticate using email or username (via our custom backend) <3
        user = authenticate(
            request=self.context.get("request"),
            username=email_or_username,
            password=password,
        )

        if user is None:
            raise serializers.ValidationError(
                "No active account found with the given credentials."
            )

        if not user.is_active:
            raise serializers.ValidationError("User account is disabled.")

        # Generate tokens <3
        refresh = self.get_token(user)

        data = {
            "refresh": str(refresh),
            "access": str(refresh.access_token),
        }

        return data

    @classmethod
    def get_token(cls, user):
        token = RefreshToken.for_user(user)
        # Add custom claims to the token <3
        token["email"] = user.email
        token["username"] = user.username
        token["is_email_verified"] = user.is_email_verified

        return token
