import api from "./axios";

/* ================= SUBJECTS ================= */

export const getSubjects = (year, term) => {
  return api.get("/study/subjects", {
    params: { year, term },
  });
};

export const getAllSubjects = async () => {
  const years = [1, 2, 3, 4];
  const terms = [1, 2];

  const requests = [];
  for (const year of years) {
    for (const term of terms) {
      requests.push(
        getSubjects(year, term).then((res) =>
          (res.data || []).map((s) => ({
            ...s,
            year,
            term,
          })),
        ),
      );
    }
  }

  const chunks = await Promise.all(requests);
  return chunks.flat().sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    if (a.term !== b.term) return a.term - b.term;
    return String(a.name || "").localeCompare(String(b.name || ""));
  });
};

export const addSubject = (data) => {
  return api.post("/admin/study/subject/add", data);
};

// ✅ الجديد
export const deleteSubject = (subjectId) => {
  return api.delete(`/admin/study/subject/${subjectId}`);
};

/* ================= FILES (LINK BASED) ================= */

// إضافة ملف كرابط
export const addFile = (data) => {
  return api.post("/admin/study/file/add", {
    subject_id: data.subject_id,
    title: data.title,
    drive_url: data.drive_url,
  });
};

// جلب ملفات مادة
export const getFiles = (subjectId) => {
  return api.get("/study/files", {
    params: { subject_id: subjectId },
  });
};

// حذف ملف
export const deleteFile = (fileId) => {
  return api.delete(`/admin/study/file/${fileId}`);
};
