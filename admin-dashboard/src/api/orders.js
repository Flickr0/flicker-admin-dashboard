import api from "./axios";

export const getOrders = () => {
  return api.get("/admin/orders");
};

export const exportOrders = () => {
  return api.get("/admin/orders/export", {
    responseType: "blob",
  });
};
