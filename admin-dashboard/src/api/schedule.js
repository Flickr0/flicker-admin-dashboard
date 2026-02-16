import api from "./axios";

// جلب الجدول
export const getSchedule = (day, group) => {
  return api.get("/schedule", {
    params: {
      day,
      group,
    },
  });
};

// إضافة عنصر جدول
export const addSchedule = (data) => {
  return api.post("/schedule", data);
};

export const deleteSchedule = (id) => {
  return api.delete(`/schedule/${id}`);
};
