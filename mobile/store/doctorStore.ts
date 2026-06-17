import { create } from 'zustand';
import apiClient, { normalizeError } from '@/services/apiClient';
import { ENDPOINTS } from '@/constants/api';
import type {
  DentistProfile,
  Testimonial,
  Appointment,
  AppointmentStatus,
  GalleryItem,
} from '@/types/models';
import type {
  PaginatedResponse,
  CreateTestimonialRequest,
  CreateDentistProfileRequest,
  UpdateDentistProfileRequest,
} from '@/types/api';

interface DoctorAppointments {
  upcoming: Appointment[];
  completed: Appointment[];
  cancelled: Appointment[];
}

interface DoctorStats {
  totalPatients: number;
  avgRating: number;
  totalReviews: number;
  totalAppointments: number;
  completedAppointments: number;
}

interface DoctorState {
  doctors: DentistProfile[];
  selectedDoctor: DentistProfile | null;
  testimonials: Testimonial[];
  isLoading: boolean;
  isLoadingTestimonials: boolean;
  error: string | null;
  searchQuery: string;

  myProfile: DentistProfile | null;
  myAppointments: DoctorAppointments;
  myReviews: Testimonial[];
  myGallery: GalleryItem[];
  doctorStats: DoctorStats;
  isLoadingMyProfile: boolean;
  isLoadingAppointments: boolean;
  isLoadingReviews: boolean;
  isLoadingGallery: boolean;

  fetchDoctors: (search?: string) => Promise<void>;
  fetchDoctorById: (id: number) => Promise<void>;
  fetchTestimonials: (doctorId?: number) => Promise<void>;
  createTestimonial: (data: CreateTestimonialRequest) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedDoctor: (doctor: DentistProfile | null) => void;
  clearSelectedDoctor: () => void;
  clearError: () => void;

  fetchMyProfile: () => Promise<DentistProfile | null>;
  createMyProfile: (data: CreateDentistProfileRequest | FormData) => Promise<void>;
  updateMyProfile: (data: UpdateDentistProfileRequest | FormData) => Promise<void>;
  fetchDoctorAppointments: (status?: AppointmentStatus) => Promise<Appointment[]>;
  fetchAllDoctorAppointments: () => Promise<void>;
  updateAppointmentStatus: (id: number, status: AppointmentStatus) => Promise<void>;
  fetchMyReviews: () => Promise<void>;
  fetchMyGallery: () => Promise<void>;
  addGalleryItem: (formData: FormData) => Promise<void>;
  deleteGalleryItem: (id: number) => Promise<void>;
  computeStats: () => void;
  clearDoctorData: () => void;
}

const extractResults = <T>(data: PaginatedResponse<T> | T[]): T[] =>
  Array.isArray(data) ? data : data.results;

export const useDoctorStore = create<DoctorState>((set, get) => ({
  doctors: [],
  selectedDoctor: null,
  testimonials: [],
  isLoading: false,
  isLoadingTestimonials: false,
  error: null,
  searchQuery: '',

  myProfile: null,
  myAppointments: { upcoming: [], completed: [], cancelled: [] },
  myReviews: [],
  myGallery: [],
  doctorStats: {
    totalPatients: 0,
    avgRating: 0,
    totalReviews: 0,
    totalAppointments: 0,
    completedAppointments: 0,
  },
  isLoadingMyProfile: false,
  isLoadingAppointments: false,
  isLoadingReviews: false,
  isLoadingGallery: false,

  fetchDoctors: async (search?: string) => {
    set({ isLoading: true, error: null });
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      const response = await apiClient.get<PaginatedResponse<DentistProfile> | DentistProfile[]>(
        ENDPOINTS.DENTIST_PROFILES,
        { params }
      );
      set({ doctors: extractResults(response.data), isLoading: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  fetchDoctorById: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get<DentistProfile>(`${ENDPOINTS.DENTIST_PROFILES}${id}/`);
      set({ selectedDoctor: response.data, isLoading: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  fetchTestimonials: async (doctorId?: number) => {
    set({ isLoadingTestimonials: true, error: null });
    try {
      const params: Record<string, string | number> = {};
      if (doctorId) params.dentist_id = doctorId;
      const response = await apiClient.get<PaginatedResponse<Testimonial> | Testimonial[]>(
        ENDPOINTS.TESTIMONIALS,
        { params }
      );
      set({ testimonials: extractResults(response.data), isLoadingTestimonials: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoadingTestimonials: false, error: apiError.message });
      throw apiError;
    }
  },

  createTestimonial: async (data: CreateTestimonialRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post<Testimonial>(ENDPOINTS.TESTIMONIALS, data);
      set((state) => ({
        testimonials: [response.data, ...state.testimonials],
        isLoading: false,
      }));
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setSelectedDoctor: (doctor: DentistProfile | null) => set({ selectedDoctor: doctor }),
  clearSelectedDoctor: () => set({ selectedDoctor: null }),
  clearError: () => set({ error: null }),

  fetchMyProfile: async () => {
    set({ isLoadingMyProfile: true, error: null });
    try {
      const response = await apiClient.get<DentistProfile>(ENDPOINTS.DENTIST_PROFILES_ME);
      set({ myProfile: response.data, isLoadingMyProfile: false });
      return response.data;
    } catch (err: any) {
      set({ isLoadingMyProfile: false });
      if (err?.response?.status === 404) {
        set({ myProfile: null });
        return null;
      }
      const apiError = normalizeError(err);
      set({ error: apiError.message });
      return null;
    }
  },

  createMyProfile: async (data: CreateDentistProfileRequest | FormData) => {
    set({ isLoadingMyProfile: true, error: null });
    try {
      const isFormData = data instanceof FormData;
      const response = await apiClient.post<DentistProfile>(
        ENDPOINTS.DENTIST_PROFILES,
        data,
        isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
      );
      set({ myProfile: response.data, isLoadingMyProfile: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoadingMyProfile: false, error: apiError.message });
      throw apiError;
    }
  },

  updateMyProfile: async (data: UpdateDentistProfileRequest | FormData) => {
    set({ isLoadingMyProfile: true, error: null });
    try {
      const isFormData = data instanceof FormData;
      const response = await apiClient.patch<DentistProfile>(
        ENDPOINTS.DENTIST_PROFILES_UPDATE_ME,
        data,
        isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
      );
      set({ myProfile: response.data, isLoadingMyProfile: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoadingMyProfile: false, error: apiError.message });
      throw apiError;
    }
  },

  fetchDoctorAppointments: async (status?: AppointmentStatus) => {
    set({ isLoadingAppointments: true, error: null });
    try {
      const params: Record<string, string> = {};
      if (status) params.status = status;
      const response = await apiClient.get<PaginatedResponse<Appointment> | Appointment[]>(
        ENDPOINTS.APPOINTMENTS,
        { params }
      );
      const appointments = extractResults(response.data);

      if (status) {
        set((state) => ({
          myAppointments: { ...state.myAppointments, [status]: appointments },
          isLoadingAppointments: false,
        }));
      } else {
        set({ isLoadingAppointments: false });
      }

      return appointments;
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoadingAppointments: false, error: apiError.message });
      return [];
    }
  },

  fetchAllDoctorAppointments: async () => {
    set({ isLoadingAppointments: true, error: null });
    try {
      const [upRes, compRes, cancRes] = await Promise.all([
        apiClient.get<PaginatedResponse<Appointment> | Appointment[]>(ENDPOINTS.APPOINTMENTS, {
          params: { status: 'upcoming' },
        }),
        apiClient.get<PaginatedResponse<Appointment> | Appointment[]>(ENDPOINTS.APPOINTMENTS, {
          params: { status: 'completed' },
        }),
        apiClient.get<PaginatedResponse<Appointment> | Appointment[]>(ENDPOINTS.APPOINTMENTS, {
          params: { status: 'cancelled' },
        }),
      ]);

      const myAppointments = {
        upcoming: extractResults(upRes.data),
        completed: extractResults(compRes.data),
        cancelled: extractResults(cancRes.data),
      };

      set({ myAppointments, isLoadingAppointments: false });
      get().computeStats();
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoadingAppointments: false, error: apiError.message });
    }
  },

  updateAppointmentStatus: async (id: number, status: AppointmentStatus) => {
    set({ error: null });
    try {
      await apiClient.patch(`${ENDPOINTS.APPOINTMENTS}${id}/`, { status });
      await get().fetchAllDoctorAppointments();
    } catch (err) {
      const apiError = normalizeError(err);
      set({ error: apiError.message });
      throw apiError;
    }
  },

  fetchMyReviews: async () => {
    set({ isLoadingReviews: true, error: null });
    try {
      const response = await apiClient.get<PaginatedResponse<Testimonial> | Testimonial[]>(
        ENDPOINTS.MY_TESTIMONIALS
      );
      const myReviews = extractResults(response.data);
      set({ myReviews, isLoadingReviews: false });
      get().computeStats();
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoadingReviews: false, error: apiError.message });
    }
  },

  fetchMyGallery: async () => {
    set({ isLoadingGallery: true, error: null });
    try {
      const { myProfile } = get();
      const params: Record<string, number> = {};
      if (myProfile) params.dentist_id = myProfile.id;
      const response = await apiClient.get<PaginatedResponse<GalleryItem> | GalleryItem[]>(
        ENDPOINTS.GALLERY,
        { params }
      );
      set({ myGallery: extractResults(response.data), isLoadingGallery: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoadingGallery: false, error: apiError.message });
    }
  },

  addGalleryItem: async (formData: FormData) => {
    set({ isLoadingGallery: true, error: null });
    try {
      await apiClient.post(ENDPOINTS.GALLERY, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await get().fetchMyGallery();
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoadingGallery: false, error: apiError.message });
      throw apiError;
    }
  },

  deleteGalleryItem: async (id: number) => {
    set({ error: null });
    try {
      await apiClient.delete(`${ENDPOINTS.GALLERY}${id}/`);
      set((state) => ({
        myGallery: state.myGallery.filter((item) => item.id !== id),
      }));
    } catch (err) {
      const apiError = normalizeError(err);
      set({ error: apiError.message });
      throw apiError;
    }
  },

  computeStats: () => {
    const { myAppointments, myReviews } = get();
    const allAppointments = [
      ...myAppointments.upcoming,
      ...myAppointments.completed,
      ...myAppointments.cancelled,
    ];

    const uniquePatients = new Set(allAppointments.map((a) => a.patient));
    const totalReviews = myReviews.length;
    const avgRating =
      totalReviews > 0 ? myReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews : 0;

    set({
      doctorStats: {
        totalPatients: uniquePatients.size,
        avgRating: Math.round(avgRating * 10) / 10,
        totalReviews,
        totalAppointments: allAppointments.length,
        completedAppointments: myAppointments.completed.length,
      },
    });
  },

  clearDoctorData: () => {
    set({
      myProfile: null,
      myAppointments: { upcoming: [], completed: [], cancelled: [] },
      myReviews: [],
      myGallery: [],
      doctorStats: {
        totalPatients: 0,
        avgRating: 0,
        totalReviews: 0,
        totalAppointments: 0,
        completedAppointments: 0,
      },
    });
  },
}));
