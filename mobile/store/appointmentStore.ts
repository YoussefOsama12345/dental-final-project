import { create } from 'zustand';
import apiClient, { normalizeError } from '@/services/apiClient';
import { ENDPOINTS } from '@/constants/api';
import type { Appointment, AppointmentStatus } from '@/types/models';
import type { PaginatedResponse, CreateAppointmentRequest, BookingDraft } from '@/types/api';

const EMPTY_BOOKING_DRAFT: BookingDraft = {
  doctorId: null,
  doctorName: null,
  date: null,
  time: null,
  duration: null,
  wayOfCommunication: null,
  patientName: null,
  patientGender: null,
  patientAge: null,
  notes: null,
};

interface AppointmentState {
  upcoming: Appointment[];
  completed: Appointment[];
  cancelled: Appointment[];
  selectedAppointment: Appointment | null;
  bookingDraft: BookingDraft;
  isLoading: boolean;
  isCreating: boolean;
  error: string | null;

  fetchAppointments: () => Promise<void>;
  fetchAppointmentsByStatus: (status: AppointmentStatus) => Promise<void>;
  fetchAppointmentById: (id: number) => Promise<void>;
  createAppointment: () => Promise<Appointment>;
  cancelAppointment: (id: number) => Promise<void>;
  updateBookingDraft: (data: Partial<BookingDraft>) => void;
  clearBookingDraft: () => void;
  setSelectedAppointment: (appointment: Appointment | null) => void;
  clearError: () => void;
}

export const useAppointmentStore = create<AppointmentState>((set, get) => ({
  upcoming: [],
  completed: [],
  cancelled: [],
  selectedAppointment: null,
  bookingDraft: { ...EMPTY_BOOKING_DRAFT },
  isLoading: false,
  isCreating: false,
  error: null,

  fetchAppointments: async () => {
    set({ isLoading: true, error: null });
    try {
      const [upcomingRes, completedRes, cancelledRes] = await Promise.all([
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

      const parse = (res: PaginatedResponse<Appointment> | Appointment[]) =>
        Array.isArray(res) ? res : res.results;

      set({
        upcoming: parse(upcomingRes.data),
        completed: parse(completedRes.data),
        cancelled: parse(cancelledRes.data),
        isLoading: false,
      });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  fetchAppointmentsByStatus: async (status: AppointmentStatus) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get<PaginatedResponse<Appointment> | Appointment[]>(
        ENDPOINTS.APPOINTMENTS,
        { params: { status } }
      );
      const appointments = Array.isArray(response.data) ? response.data : response.data.results;

      set((state) => ({
        ...state,
        [status]: appointments,
        isLoading: false,
      }));
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  fetchAppointmentById: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get<Appointment>(`${ENDPOINTS.APPOINTMENTS}${id}/`);
      set({ selectedAppointment: response.data, isLoading: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  createAppointment: async () => {
    const { bookingDraft } = get();
    if (!bookingDraft.doctorId || !bookingDraft.date || !bookingDraft.time) {
      throw new Error('Booking draft is incomplete');
    }

    set({ isCreating: true, error: null });
    try {
      const payload: CreateAppointmentRequest = {
        dentist_id: bookingDraft.doctorId,
        date: bookingDraft.date,
        time: bookingDraft.time,
        notes: bookingDraft.notes ?? undefined,
        status: 'upcoming',
        way_of_communication: bookingDraft.wayOfCommunication ?? 'Messaging',
        duration: bookingDraft.duration ?? undefined,
      };

      const response = await apiClient.post<Appointment>(ENDPOINTS.APPOINTMENTS, payload);
      const newAppointment = response.data;

      set((state) => ({
        upcoming: [newAppointment, ...state.upcoming],
        isCreating: false,
      }));

      return newAppointment;
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isCreating: false, error: apiError.message });
      throw apiError;
    }
  },

  cancelAppointment: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.patch(`${ENDPOINTS.APPOINTMENTS}${id}/`, { status: 'cancelled' });

      set((state) => {
        const appointment = state.upcoming.find((a) => a.id === id);
        if (!appointment) return { isLoading: false };
        return {
          upcoming: state.upcoming.filter((a) => a.id !== id),
          cancelled: [
            { ...appointment, status: 'cancelled' as AppointmentStatus },
            ...state.cancelled,
          ],
          isLoading: false,
        };
      });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  updateBookingDraft: (data: Partial<BookingDraft>) =>
    set((state) => ({ bookingDraft: { ...state.bookingDraft, ...data } })),

  clearBookingDraft: () => set({ bookingDraft: { ...EMPTY_BOOKING_DRAFT } }),

  setSelectedAppointment: (appointment) => set({ selectedAppointment: appointment }),

  clearError: () => set({ error: null }),
}));
