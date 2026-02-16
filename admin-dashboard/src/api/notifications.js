import axios from "./axios";

export const sendNotification = (data) =>
  axios.post("/admin/notify", data);

export const getNotifications = () =>
  axios.get("/notifications");

export const deleteNotification = (id) =>
  axios.delete(`/notifications/${id}`);

export const markAsRead = (id) =>
  axios.post("/notifications/read", null, {
    params: { notification_id: id },
  });
