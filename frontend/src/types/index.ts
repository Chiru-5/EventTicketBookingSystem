export type Role = "USER" | "ADMIN";

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number | string;
  totalSeats: number;
  availableSeats: number;
  createdAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number | string;
  status: BookingStatus;
  bookedAt: string;
  event?: EventItem;
}

export interface BookingWithEvent extends Booking {
  event: EventItem;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginData {
  token: string;
  user: User;
}

export interface EventFilters {
  search?: string;
  category?: string;
  date?: string;
}

export interface EventPayload {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  totalSeats: number;
}

export interface CreateBookingPayload {
  eventId: string;
  tickets: number;
}
