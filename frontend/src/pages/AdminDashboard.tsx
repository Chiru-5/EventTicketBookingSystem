import { useEffect, useState } from "react";
import EventForm from "../components/EventForm";
import {
  createEvent,
  deleteEvent,
  getEvents,
  updateEvent,
} from "../services/event.service";
import { getApiErrorMessage } from "../services/api";
import type { EventItem, EventPayload } from "../types";

function AdminDashboard() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    getEvents()
      .then((response) => {
        if (!active) return;
        setEvents(response.data);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(getApiErrorMessage(err, "Failed to load events."));
      })
      .finally(() => {
        if (!active) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadCount]);

  const handleSave = async (payload: EventPayload) => {
    setIsSaving(true);
    setActionError("");
    setSuccessMessage("");

    try {
      if (editingEvent) {
        await updateEvent(editingEvent.id, payload);
        setSuccessMessage("Event updated successfully.");
      } else {
        await createEvent(payload);
        setSuccessMessage("Event created successfully.");
      }
      setShowForm(false);
      setEditingEvent(null);
      setReloadCount((count) => count + 1);
    } catch (err: unknown) {
      setActionError(getApiErrorMessage(err, "Failed to save event."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async (eventId: string) => {
    setIsDeleting(true);
    setActionError("");
    setSuccessMessage("");

    try {
      await deleteEvent(eventId);
      setSuccessMessage("Event deleted successfully.");
      setDeletingId(null);
      setReloadCount((count) => count + 1);
    } catch (err: unknown) {
      setActionError(getApiErrorMessage(err, "Failed to delete event."));
      setDeletingId(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-64px)] bg-[#F5F6F8] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#172B4D]">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-[#64748B]">
              Create, update, and manage platform events.
            </p>
          </div>

          {!showForm && (
            <button
              type="button"
              onClick={() => {
                setEditingEvent(null);
                setActionError("");
                setSuccessMessage("");
                setShowForm(true);
              }}
              className="rounded-lg bg-[#4263EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Create Event
            </button>
          )}
        </div>

        {successMessage && (
          <p
            className="mt-6 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700"
            role="status"
          >
            {successMessage}
          </p>
        )}

        {actionError && !showForm && (
          <p
            className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {actionError}
          </p>
        )}

        {showForm && (
          <div className="mt-8">
            <EventForm
              key={editingEvent?.id ?? "new"}
              initialEvent={editingEvent}
              isSubmitting={isSaving}
              error={actionError}
              onSubmit={handleSave}
              onCancel={() => {
                setShowForm(false);
                setEditingEvent(null);
                setActionError("");
              }}
            />
          </div>
        )}

        <section className="mt-8 overflow-hidden rounded-2xl bg-white shadow-sm">
          {isLoading ? (
            <p className="p-8 text-center text-[#64748B]">Loading events...</p>
          ) : error ? (
            <div className="p-8 text-center" role="alert">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          ) : events.length === 0 ? (
            <p className="p-8 text-center text-[#64748B]">
              No events created yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase text-[#64748B]">
                  <tr>
                    <th className="px-6 py-4">Code</th>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Venue</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Available</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {events.map((event) => (
                    <tr key={event.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-[#172B4D]">
                        {event.eventCode}
                      </td>
                      <td className="px-6 py-4 font-medium text-[#172B4D]">
                        {event.name}
                      </td>
                      <td className="px-6 py-4 text-[#64748B]">
                        {event.venue}
                      </td>
                      <td className="px-6 py-4 text-[#64748B]">
                        {event.category}
                      </td>
                      <td className="px-6 py-4 font-medium text-[#172B4D]">
                        ₹{Number(event.ticketPrice)}
                      </td>
                      <td className="px-6 py-4 text-[#64748B]">
                        {event.availableSeats} / {event.totalSeats}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEvent(event);
                              setActionError("");
                              setSuccessMessage("");
                              setShowForm(true);
                            }}
                            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-[#172B4D] hover:border-[#4263EB] hover:text-[#4263EB]"
                          >
                            Edit
                          </button>

                          {deletingId === event.id ? (
                            <>
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() =>
                                  void handleConfirmDelete(event.id)
                                }
                                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingId(null)}
                                className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-[#64748B] hover:bg-gray-50"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDeletingId(event.id)}
                              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default AdminDashboard;
