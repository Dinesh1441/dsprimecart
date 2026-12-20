// lib/api.js
import toast from "react-hot-toast";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        "withcredentials" : "include",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch (networkErr) {
    toast.error("Network error — please check your connection.");
    throw networkErr;
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = data.message || "Something went wrong";
    toast.error(message);                       // ← automatic error toast
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  get:  (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body: JSON.stringify(body) }),
  put:  (path, body) => request(path, { method: "PUT",  body: JSON.stringify(body) }),
  del:  (path) => request(path, { method: "DELETE" }),
};