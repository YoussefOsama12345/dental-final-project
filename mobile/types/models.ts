export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string | null;
  profile_picture: string | null;
  profile_picture_url: string | null;
  is_staff: boolean;
  is_active: boolean;
  is_email_verified: boolean;
  date_joined: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export type Gender = 'male' | 'female';

export interface PatientProfile {
  id: number;
  user_id: number;
  name: string | null;
  phone: string | null;
  gender: Gender | null;
  address: string | null;
  date_of_birth: string | null;
  created_at: string;
}

export interface MedicalAttachment {
  id: number;
  medical_record: number;
  file: string | null;
  file_url: string | null;
  description: string | null;
  created_at: string;
}

export interface MedicalRecord {
  id: number;
  patient_id: number;
  ai_result: number | null;
  created_at: string;
  updated_at: string;
  attachments?: MedicalAttachment[];
}

export type AICondition =
  | 'caries'
  | 'gingivitis'
  | 'calculus'
  | 'ulcer'
  | 'hypodontia'
  | 'discoloration'
  | string;

export type ScanSeverity = 'red' | 'yellow' | 'green';

export interface AIResult {
  id: number;
  predicted_class: AICondition | null;
  confidence_score: number | null;
  probabilities: Record<string, number> | null;
  created_at: string;
  description: string | null;
  suggestion: string | null;
  severity: ScanSeverity;
}

export interface AssignedDoctorSummary {
  id: number;
  first_name: string;
  last_name: string;
  specialty: string;
  assigned_date: string;
}

export interface PatientHistorySummary {
  total_visits: number;
  first_visit: string | null;
  last_visit: string | null;
}

export interface MedicalRecordWithDetails extends Omit<MedicalRecord, 'ai_result'> {
  ai_result: AIResult | null;
  attachments: MedicalAttachment[];
}

export interface PatientFullHistory {
  patient: PatientProfile;
  assigned_doctors: AssignedDoctorSummary[];
  medical_records: MedicalRecordWithDetails[];
  summary: PatientHistorySummary;
}

export interface DentalAnalysisResult {
  message: string;
  ai_prediction: Record<string, unknown>;
  ai_result_id: number;
  medical_record_id: number;
  image_path: string;
  description: string;
  suggestion: string;
  severity: ScanSeverity;
  ai_result: AIResult;
}

export interface DentistProfile {
  id: number;
  user_id: number;
  dentist_username: string;
  dentist_first_name: string;
  dentist_last_name: string;
  dentist_email: string;
  specialty: string | null;
  about_me: string | null;
  years_of_experience: number | null;
  profile_image: string | null;
  profile_image_url: string | null;
  phone_number: string | null;
}

export interface Testimonial {
  id: number;
  dentist_id: number;
  dentist_name: string;
  patient: number;
  patient_username: string;
  patient_name: string;
  feedback: string | null;
  rating: number;
  created_at: string;
}

export type AppointmentStatus = 'upcoming' | 'completed' | 'cancelled';
export type WayOfCommunication = 'Messaging' | 'Voice Call' | 'Video Call';
export type PaymentMethod = 'Cash' | 'Credit Card';

export interface Appointment {
  id: number;
  dentist_id: number;
  patient: number;
  date: string;
  time: string;
  duration: string | null;
  notes: string | null;
  status: AppointmentStatus;
  way_of_communication: WayOfCommunication;
  payment_method: PaymentMethod | null;
}

export interface GalleryItem {
  id: number;
  dentist_id: number;
  image: string | null;
  image_url: string | null;
  description: string | null;
  created_at: string;
}

export type RelationshipStatus = 'active' | 'inactive' | 'pending';

export interface PatientDoctorRelationship {
  id: number;
  patient_id: number;
  doctor_id: number;
  status: RelationshipStatus;
  assigned_date: string;
  notes: string | null;
  created_at: string;
}
