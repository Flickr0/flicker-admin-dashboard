import { useEffect, useState } from "react";
import {
  sendNotification,
  getNotifications,
  deleteNotification,
} from "../api/notifications";

export default function Notifications() {
  const [form, setForm] = useState({
    user_id: "",
    title: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [items, setItems] = useState([]);

  const loadNotifications = async () => {
    try {
      const res = await getNotifications();
      setItems(res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const submit = async () => {
    if (!form.user_id || !form.title || !form.message) {
      alert("Please complete all fields");
      return;
    }

    setLoading(true);
    setSuccess("");

    try {
      await sendNotification({
        user_id: Number(form.user_id),
        title: form.title,
        message: form.message,
      });

      setSuccess("Notification sent successfully.");

      setForm({
        user_id: "",
        title: "",
        message: "",
      });

      loadNotifications();
    } catch (e) {
      console.error(e);
      alert("Failed to send notification");
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this notification?")) return;
    await deleteNotification(id);
    loadNotifications();
  };

  return (
    <div className="page-wrap">
      <section className="page-header">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Send direct notifications and manage sent records.</p>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr,1fr]">
        <div className="surface p-5 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Send Notification</h2>

          <input
            className="input-modern"
            placeholder="User ID"
            value={form.user_id}
            onChange={(e) => setForm({ ...form, user_id: e.target.value })}
          />

          <input
            className="input-modern"
            placeholder="Notification title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <textarea
            className="textarea-modern min-h-32"
            placeholder="Notification body"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />

          <button onClick={submit} disabled={loading} className="btn-primary">
            {loading ? "Sending..." : "Send"}
          </button>

          {success && <div className="text-sm font-semibold text-teal-700">{success}</div>}
        </div>

        <div className="surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Sent Notifications</h2>
            <span className="badge">{items.length} items</span>
          </div>

          <div className="space-y-3">
            {items.map((n) => (
              <div key={n.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-slate-800">{n.title}</div>
                    <div className="mt-1 text-sm text-slate-600">{n.message}</div>
                  </div>

                  <button
                    onClick={() => remove(n.id)}
                    className="text-xs font-semibold text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}

            {items.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                No notifications found.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
