const API_URL = "http://localhost:5000";

export async function getConfig() {
  const response = await fetch(`${API_URL}/api/config`);

  if (!response.ok) {
    throw new Error("Failed to fetch configuration");
  }

  return response.json();
}

export async function createEstimate(data) {
  const response = await fetch(`${API_URL}/api/estimate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to create estimate");
  }

  return result;
}