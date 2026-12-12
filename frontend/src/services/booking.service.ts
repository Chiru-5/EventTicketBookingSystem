import api from "./api";
import type {
  ApiResponse,
  Booking,
  BookingWithEvent,
  CreateBookingPayload,
} from "../types";

export const createBooking = async (
  payload: CreateBookingPayload
): Promise<ApiResponse<Booking>> => {
  const response = await api.post<ApiResponse<Booking>>("/bookings", payload);
  return response.data;
};

export const getMyBookings = async (): Promise<
  ApiResponse<BookingWithEvent[]>
> => {
  const response = await api.get<ApiResponse<BookingWithEvent[]>>("/bookings");
  return response.data;
};

export const getBookingById = async (
  id: string
): Promise<ApiResponse<BookingWithEvent>> => {
  const response = await api.get<ApiResponse<BookingWithEvent>>(
    `/bookings/${id}`
  );
  return response.data;
};

export const cancelBooking = async (
  id: string
): Promise<ApiResponse<BookingWithEvent>> => {
  const response = await api.patch<ApiResponse<BookingWithEvent>>(
    `/bookings/${id}/cancel`
  );
  return response.data;
};
