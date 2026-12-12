import api from "./api";
import type {
  ApiResponse,
  EventFilters,
  EventItem,
  EventPayload,
} from "../types";

export const getEvents = async (
  filters?: EventFilters
): Promise<ApiResponse<EventItem[]>> => {
  const params: Record<string, string> = {};

  if (filters?.search && filters.search.trim().length > 0) {
    params.search = filters.search.trim();
  }
  if (filters?.category && filters.category !== "All") {
    params.category = filters.category;
  }
  if (filters?.date && filters.date.trim().length > 0) {
    params.date = filters.date.trim();
  }

  const response = await api.get<ApiResponse<EventItem[]>>("/events", {
    params,
  });

  return response.data;
};

export const getEventById = async (
  id: string
): Promise<ApiResponse<EventItem>> => {
  const response = await api.get<ApiResponse<EventItem>>(`/events/${id}`);
  return response.data;
};

export const createEvent = async (
  payload: EventPayload
): Promise<ApiResponse<EventItem>> => {
  const response = await api.post<ApiResponse<EventItem>>("/events", payload);
  return response.data;
};

export const updateEvent = async (
  id: string,
  payload: EventPayload
): Promise<ApiResponse<EventItem>> => {
  const response = await api.put<ApiResponse<EventItem>>(
    `/events/${id}`,
    payload
  );
  return response.data;
};

export const deleteEvent = async (
  id: string
): Promise<ApiResponse<undefined>> => {
  const response = await api.delete<ApiResponse<undefined>>(`/events/${id}`);
  return response.data;
};
