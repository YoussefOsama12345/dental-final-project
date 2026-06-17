export const API_BASE_URL = 'https://api.dentai.yousefsenada.me';
export const CHATBOT_API_BASE_URL = 'https://chatbot.dentai.yousefsenada.me';

export const ENDPOINTS = {
  LOGIN: '/api/auth/login/',
  LOGOUT: '/api/auth/logout/',
  REFRESH: '/api/auth/refresh/',
  PASSWORD_RESET: '/api/auth/password-reset/',
  PASSWORD_RESET_VERIFY: '/api/auth/password-reset/verify/',
  PASSWORD_RESET_COMPLETE: '/api/auth/password-reset/complete/',
  VERIFY_EMAIL: '/api/auth/verify-email/',
  VERIFY_EMAIL_CONFIRM: '/api/auth/verify-email/confirm/',

  USERS: '/api/users/users/',
  USERS_ME: '/api/users/users/me/',
  USERS_UPDATE_ME: '/api/users/users/update_me/',
  USERS_DELETE_ME: '/api/users/users/delete_me/',
  USERS_CHANGE_PASSWORD: '/api/users/users/change_password/',

  PATIENT_PROFILES: '/api/patient/profiles/',
  PATIENT_PROFILES_ME: '/api/patient/profiles/me/',
  PATIENT_PROFILES_MY_HISTORY: '/api/patient/profiles/my_history/',

  MEDICAL_RECORDS: '/api/patient/medical-records/',

  AI_RESULTS: '/api/patient/ai-results/',
  ANALYZE_DENTAL_IMAGE: '/api/patient/analyze-dental-image/',

  PATIENT_DOCTOR_RELATIONSHIPS: '/api/patient/patient-doctor-relationships/',

  DENTIST_PROFILES: '/api/portofolio/dentist-profiles/',
  DENTIST_PROFILES_ME: '/api/portofolio/dentist-profiles/me/',
  DENTIST_PROFILES_UPDATE_ME: '/api/portofolio/dentist-profiles/update_me/',

  TESTIMONIALS: '/api/portofolio/testimonials/',
  MY_TESTIMONIALS: '/api/portofolio/testimonials/my_testimonials/',

  APPOINTMENTS: '/api/portofolio/appointments/',

  GALLERY: '/api/portofolio/gallery/',
} as const;

export const CHATBOT_ENDPOINTS = {
  CHAT: '/api/v1/chat',
  CHAT_AUDIO: '/api/v1/chat/audio',
  SUPPORT: '/api/v1/support',
  SUPPORT_AUDIO: '/api/v1/support/audio',
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: '@dentai:access_token',
  REFRESH_TOKEN: '@dentai:refresh_token',
  USER: '@dentai:user',
  IS_DOCTOR: '@dentai:is_doctor',
  DENTIST_PROFILE_ID: '@dentai:dentist_profile_id',
  DOCTOR_SCHEDULE: '@dentai:doctor_schedule',
  THEME_MODE: '@dentai:theme_mode',
  LANGUAGE: '@dentai:language',
} as const;
