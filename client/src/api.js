const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");
const API = `${API_BASE}/api`;

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Cannot connect to the server. Check that your Express API is running.");
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof data === "object" && data
      ? data.error || data.message || (Array.isArray(data.errors) ? data.errors.join(", ") : "")
      : data;
    throw new Error(message || `Request failed (${response.status}).`);
  }
  return data;
}

export const api = {
  getBooks: ({ q = "", categoryId = "" } = {}) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (categoryId) params.set("category_id", categoryId);
    const query = params.toString();
    return request(`/books${query ? `?${query}` : ""}`);
  },
  getBook: (id) => request(`/books/${id}`),
  createBook: (book) => request("/books", { method: "POST", body: JSON.stringify(book) }),
  updateBook: (id, book) => request(`/books/${id}`, { method: "PUT", body: JSON.stringify(book) }),
  deleteBook: (id) => request(`/books/${id}`, { method: "DELETE" }),
  getAuthors: () => request("/authors"),
  getCategories: () => request("/categories"),
};