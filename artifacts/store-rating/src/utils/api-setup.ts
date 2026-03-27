// This file intercepts all fetch requests to inject the auth token
// Since generated Orval clients often use standard window.fetch, this ensures tokens are passed.
export function setupFetchInterceptor() {
  const originalFetch = window.fetch;
  
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const token = localStorage.getItem('auth_token');
    
    if (token) {
      init = init || {};
      init.headers = {
        ...init.headers,
        Authorization: `Bearer ${token}`,
      };
    }
    
    return originalFetch(input, init);
  };
}
