// Thin fetch wrapper for the eBarangay API. Throws an Error with .status and .errors on failure.
export async function api(path, { method = 'GET', body } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = { success: false, message: 'The server sent an unexpected response.' };
  }
  if (!response.ok || !payload.success) {
    const error = new Error(payload.message || 'Something went wrong. Please try again.');
    error.status = response.status;
    error.errors = payload.errors;
    throw error;
  }
  return payload.data;
}
