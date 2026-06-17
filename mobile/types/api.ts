import type {
  Gender,
  WayOfCommunication,
  AppointmentStatus,
  RelationshipStatus,
} from './models';

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetVerifyRequest {
  email: string;
  code: string;
}

export interface PasswordResetCompleteRequest {
  email: string;
  reset_token: string;
  new_password: string;
  confirm_password: string;
}

export interface VerifyEmailRequest {
  email: string;
}

export interface VerifyEmailConfirmRequest {
  email: string;
  code: string;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

export interface UpdateUserRequest {
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  profile_picture?: { uri: string; name: string; type: string } | string | null;
}

export interface CreatePatientProfileRequest {
  name: string;
  phone?: string;
  gender?: Gender;
  address?: string;
  date_of_birth?: string;
}

export interface UpdatePatientProfileRequest extends Partial<CreatePatientProfileRequest> {}

export interface CreateAppointmentRequest {
  dentist_id: number;
  date: string;
  time: string;
  notes?: string;
  status?: AppointmentStatus;
  way_of_communication?: WayOfCommunication;
  duration?: string;
}

export interface UpdateAppointmentRequest extends Partial<CreateAppointmentRequest> {}

export interface CreateTestimonialRequest {
  dentist_id: number;
  feedback: string;
  rating: number;
}

export interface CreateDentistProfileRequest {
  specialty?: string;
  about_me?: string;
  years_of_experience?: number;
  phone_number?: string;
}

export interface UpdateDentistProfileRequest extends Partial<CreateDentistProfileRequest> {}

export interface CreateRelationshipRequest {
  doctor_id: number;
  patient_id?: number;
  status?: RelationshipStatus;
  notes?: string;
}

export interface BookingDraft {
  doctorId: number | null;
  doctorName: string | null;
  date: string | null;
  time: string | null;
  duration: string | null;
  wayOfCommunication: WayOfCommunication | null;
  patientName: string | null;
  patientGender: Gender | null;
  patientAge: string | null;
  notes: string | null;
}
