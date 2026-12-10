export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// One place that talks to the backend. Returns parsed JSON, or throws an
// Error whose message is safe to show to the user.
export async function apiRequest(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // fetch only throws when the request never reached the server
    throw new Error(
      "Cannot reach the server. Check that it is running and try again.",
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // the response had no JSON body
  }

  // fetch does NOT throw on 400, 401, 409, 500, so we check ourselves
  if (!response.ok) {
    const message =
      (data && (data.error || (data.errors && data.errors.join(" ")))) ||
      `Request failed (${response.status}).`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}
