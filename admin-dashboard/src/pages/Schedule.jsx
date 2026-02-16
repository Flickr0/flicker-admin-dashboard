import { useEffect, useState } from "react";
import { getSchedule, addSchedule, deleteSchedule } from "../api/schedule";

const dayKeyFromDate = (date) => {
  const day = date.getDay();
  switch (day) {
    case 0:
      return "sun";
    case 1:
      return "mon";
    case 2:
      return "tue";
    case 3:
      return "wed";
    case 4:
      return "thu";
    case 5:
      return "fri";
    case 6:
    default:
      return "sat";
  }
};

const dayLabel = (key) => {
  const map = {
    sat: "السبت",
    sun: "الأحد",
    mon: "الاثنين",
    tue: "الثلاثاء",
    wed: "الأربعاء",
    thu: "الخميس",
    fri: "الجمعة",
  };
  return map[key] || key;
};

const formatTimeForDB = (time) => {
  if (!time) return "";
  let [h] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}.${ampm}`;
};

const parseTimeToMinutes = (raw) => {
  if (!raw) return Number.POSITIVE_INFINITY;
  const value = String(raw).trim().toUpperCase();

  // 24h format: 06:30
  const hhmm = value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (hhmm) {
    const h = Number(hhmm[1]);
    const m = Number(hhmm[2]);
    return h * 60 + m;
  }

  // 12h formats: 6.AM, 6 PM, 06:30PM, 10.AM
  const ampm = value.match(/^(\d{1,2})(?:([:.])(\d{2})?)?\s*(AM|PM)$/);
  if (ampm) {
    let h = Number(ampm[1]);
    const sep = ampm[2];
    const mm = ampm[3];
    const meridiem = ampm[4];
    if (sep === ":" && mm == null) return Number.POSITIVE_INFINITY;
    const m = Number(mm || 0);
    if (h === 12) h = 0;
    if (meridiem === "PM") h += 12;
    return h * 60 + m;
  }

  return Number.POSITIVE_INFINITY;
};

const scheduleOrderKey = (minutes) => {
  const dayStart = 6 * 60; // 06:00 AM
  const dayEnd = 17 * 60; // 05:00 PM
  if (minutes >= dayStart && minutes <= dayEnd) {
    return minutes - dayStart;
  }
  // keep out-of-window times at the end
  return 10000 + ((minutes - dayStart + 1440) % 1440);
};

const sortScheduleItems = (list) => {
  return [...list].sort((a, b) => {
    const aStart = parseTimeToMinutes(a.start_time);
    const bStart = parseTimeToMinutes(b.start_time);
    const byStart = scheduleOrderKey(aStart) - scheduleOrderKey(bStart);
    if (byStart !== 0) return byStart;

    const aEnd = parseTimeToMinutes(a.end_time);
    const bEnd = parseTimeToMinutes(b.end_time);
    const byEnd = aEnd - bEnd;
    if (byEnd !== 0) return byEnd;

    return (a.id || 0) - (b.id || 0);
  });
};

export default function Schedule() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [day, setDay] = useState(dayKeyFromDate(new Date()));
  const [group, setGroup] = useState("A");

  const [form, setForm] = useState({
    university_id: "BIS",
    day: dayKeyFromDate(new Date()),
    group: "A",
    subject: "",
    start_time: "",
    end_time: "",
    place: "",
    type: "lecture",
  });

  const loadSchedule = async () => {
    setLoading(true);
    try {
      const res = await getSchedule(day, group);
      const next = Array.isArray(res?.data?.items) ? res.data.items : [];
      setItems(sortScheduleItems(next));
    } catch (e) {
      console.error(e);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedule();
  }, [day, group]);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      day,
      group,
    }));
  }, [day, group]);

  const submit = async () => {
    const payload = {
      university_id: "BIS",
      day: form.day,
      group: form.group,
      subject: form.subject,
      subject_code: form.subject,
      start_time: formatTimeForDB(form.start_time),
      end_time: formatTimeForDB(form.end_time),
      place: form.place,
      type: form.type,
    };

    console.log("SENDING (DB FORMAT):", payload);

    await addSchedule(payload);

    setForm({
      university_id: "BIS",
      day,
      group,
      subject: "",
      start_time: "",
      end_time: "",
      place: "",
      type: "lecture",
    });

    loadSchedule();
  };

  const remove = async (id) => {
    if (!window.confirm("Are you sure you want to delete this schedule item?")) return;
    await deleteSchedule(id);
    loadSchedule();
  };

  if (loading) return <div className="loading-card">Loading schedule...</div>;

  return (
    <div className="page-wrap">
      <section className="page-header">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="page-title">Schedule</h1>
            <p className="page-subtitle">Create and manage class schedules.</p>
          </div>
          <div className="flex gap-3">
            <select
              className="select-modern"
              value={day}
              onChange={(e) => setDay(e.target.value)}
            >
              <option value="sat">السبت</option>
              <option value="sun">الأحد</option>
              <option value="mon">الاثنين</option>
              <option value="tue">الثلاثاء</option>
              <option value="wed">الأربعاء</option>
              <option value="thu">الخميس</option>
              <option value="fri">الجمعة</option>
            </select>

            <select
              className="select-modern"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
            >
              <option value="A">المجموعة A</option>
              <option value="B">المجموعة B</option>
              <option value="C">المجموعة C</option>
              <option value="D">المجموعة D</option>
            </select>
          </div>
        </div>
      </section>

      <section className="surface p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <select
            className="select-modern"
            value={form.day}
            onChange={(e) => setForm({ ...form, day: e.target.value })}
          >
            <option value="sat">السبت</option>
            <option value="sun">الأحد</option>
            <option value="mon">الاثنين</option>
            <option value="tue">الثلاثاء</option>
            <option value="wed">الأربعاء</option>
            <option value="thu">الخميس</option>
            <option value="fri">الجمعة</option>
          </select>

          <select
            className="select-modern"
            value={form.group}
            onChange={(e) => setForm({ ...form, group: e.target.value })}
          >
            <option value="A">المجموعة A</option>
            <option value="B">المجموعة B</option>
            <option value="C">المجموعة C</option>
            <option value="D">المجموعة D</option>
          </select>

          <input
            className="input-modern"
            placeholder="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />

          <input
            className="input-modern"
            placeholder="Place"
            value={form.place}
            onChange={(e) => setForm({ ...form, place: e.target.value })}
          />

          <input
            type="time"
            className="input-modern"
            value={form.start_time}
            onChange={(e) => setForm({ ...form, start_time: e.target.value })}
          />

          <input
            type="time"
            className="input-modern"
            value={form.end_time}
            onChange={(e) => setForm({ ...form, end_time: e.target.value })}
          />

          <select
            className="select-modern"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            <option value="lecture">محاضرة</option>
            <option value="lab">معمل</option>
            <option value="workshop">ورشة</option>
          </select>

          <button onClick={submit} className="btn-primary">
            Add Item
          </button>
        </div>
      </section>

      <div className="table-shell">
        <table className="table-modern">
          <thead>
            <tr>
              <th>Day</th>
              <th>Group</th>
              <th>Subject</th>
              <th>Subject Code</th>
              <th>Time</th>
              <th>Place</th>
              <th>Type</th>
              <th>Control</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>{dayLabel(i.day)}</td>
                <td>{i.group}</td>
                <td className="font-semibold text-slate-800">{i.subject}</td>
                <td>{i.subject_code || "-"}</td>
                <td>
                  {i.start_time} - {i.end_time}
                </td>
                <td>{i.place}</td>
                <td>
                  <span className="badge">{i.type}</span>
                </td>
                <td>
                  <button onClick={() => remove(i.id)} className="btn-danger">
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {items.length === 0 && (
              <tr>
                <td colSpan="8" className="px-4 py-8 text-center text-slate-500">
                  No schedule items.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

