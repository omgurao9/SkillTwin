const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {}),
    },
  });

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }
  }

  if (!res.ok) {
    const message =
      (data && (data.detail || data.message)) ||
      `Request failed with HTTP ${res.status}`;
    const err = new Error(typeof message === "string" ? message : JSON.stringify(message));
    err.status = res.status;
    throw err;
  }

  return data;
}

export const api = {
  health: () => request("/health"),
  getSources: () => request("/sources"),
  addGithubSource: (url) =>
    request("/sources/github", {
      method: "POST",
      body: JSON.stringify({ url }),
    }),
  addResumeSource: (file) => {
    const form = new FormData();
    form.append("file", file);
    return request("/sources/resume", {
      method: "POST",
      body: form,
    });
  },
  deleteSource: (id) =>
    request(`/sources/${id}`, {
      method: "DELETE",
    }),
  getSkills: () => request("/skills"),
  matchJob: (job_description) =>
    request("/match", {
      method: "POST",
      body: JSON.stringify({ job_description }),
    }),
};
