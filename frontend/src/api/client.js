const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8010";

async function postForm(path, formData) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "request failed");
  }
  return res.json();
}

async function postJson(path, data) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "request failed");
  }
  return res.json();
}

export { API_BASE, postForm, postJson };

