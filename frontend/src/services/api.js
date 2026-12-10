
const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:4000/api';

const call = async (path, opts = {}) => {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...opts.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.error || `Request failed with status ${response.status}`
      );
    }

    return data;
  } catch (error) {
    console.error('Bharathi AI API Error:', error);
    throw error;
  }
};

// Get chat history
export const history = (sessionId) =>
  call(
    `/chat/history?sessionId=${encodeURIComponent(sessionId)}`
  );

// Delete chat history
export const removeHistory = (sessionId) =>
  call('/chat/history', {
    method: 'DELETE',
    body: JSON.stringify({ sessionId }),
  });

// Send message to AI
export const chat = (data) =>
  call('/chat', {
    method: 'POST',
    body: JSON.stringify(data),
  });
