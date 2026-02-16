import api from "./axios";

// get all notes
export const getNotes = () => api.get("/notes");

// add new note
export const addNote = (data) =>
  api.post("/admin/notes/add", data);

// DELETE NOTE (المسح الحقيقي)
export const deleteNote = (id) =>
  api.delete(`/admin/notes/${id}`);
