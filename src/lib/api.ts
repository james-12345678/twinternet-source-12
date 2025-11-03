export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || `https://anansiai.com/dotnet-api`
).replace(/\/+$/,'');

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.replace(/^\/+/, '');
  return `${API_BASE_URL}/${clean}`;
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  // Entire function is defensive: always return a Response instead of throwing where possible.
  try {
    // Short-circuit repeated failing attempts to the configured API by caching an "unreachable" flag.

    const cleanPath = typeof path === 'string' ? path.replace(/^\/+/, '') : '';
    const isAbsolute = /^https?:\/\//i.test(path);
    const relUrl = cleanPath ? `/${cleanPath}` : null;
    const fullUrl = isAbsolute ? path : `${API_BASE_URL}/${cleanPath}`;

    const headers = {
      Accept: 'application/json',
      ...(options.headers || {}),
    } as Record<string,string>;
    try {
      try {
        const storedToken = localStorage.getItem('auth_token');
        if (storedToken && !headers['Authorization']) {
          headers['Authorization'] = `Bearer ${storedToken}`;
        }
      } catch (e) {
        // ignore localStorage errors
      }

      // Use a robust wrapper around global fetch to avoid synchronous throws from patched fetch implementations
    let globalFetch: any;
    try {
      globalFetch = (globalThis as any).fetch;
    } catch (e) {
      // some instrumentation (eg fullstory) may throw when accessing window.fetch; treat as unavailable
      globalFetch = undefined;
    }

    // Detect if global fetch is native or instrumented. Instrumented wrappers (FullStory) often break by throwing synchronously.
    const isNativeFetch = typeof globalFetch === 'function' && /\[native code\]/.test(String(globalFetch));

    const nativeFetch = isNativeFetch
      ? (async (input: RequestInfo, init?: RequestInit) => {
          try {
            // call native fetch inside microtask
            return await Promise.resolve().then(() => (globalFetch as any).call(globalThis, input, init));
          } catch (err) {
            throw err;
          }
        })
      : undefined;

    // Helper to call nativeFetch safely and return Response or null on failure. If nativeFetch is not available, return null
    const safeCall = async (input: RequestInfo, init?: RequestInit) => {
      if (typeof nativeFetch !== 'function') return null;
      try {
        const p = Promise.resolve().then(() => nativeFetch(input, init));
        const r = await p;
        return r as Response;
      } catch (err: any) {
        console.debug('safeCall fetch failed for', input, err);
        return null;
      }
    };

      // Helper to attempt XHR when fetch is unavailable or patched
      const xhrFetch = (url: string, init?: RequestInit) => new Promise<Response>((resolve) => {
        try {
          const xhr = new XMLHttpRequest();
          const method = (init && (init.method as string)) || 'GET';
          xhr.open(method, url, true);
          const hdrs = (init && (init.headers as Record<string,string>)) || {};
          try {
            for (const k of Object.keys(hdrs)) xhr.setRequestHeader(k, hdrs[k]);
          } catch (e) {}
          xhr.onreadystatechange = () => {
            if (xhr.readyState === 4) {
              try {
                const headers = new Headers();
                // parse all response headers
                const raw = xhr.getAllResponseHeaders() || '';
                raw.trim().split(/\r?\n/).forEach((line) => {
                  const idx = line.indexOf(':');
                  if (idx > 0) {
                    const name = line.slice(0, idx).trim();
                    const value = line.slice(idx + 1).trim();
                    headers.append(name, value);
                  }
                });
                const res = new Response(xhr.responseText, { status: xhr.status || 0, headers });
                resolve(res);
              } catch (e) {
                resolve(new Response(JSON.stringify({ message: 'xhr error' }), { status: 599, headers: { 'Content-Type': 'application/json' } }));
              }
            }
          };
          xhr.onerror = () => resolve(new Response(JSON.stringify({ message: 'xhr network error' }), { status: 599, headers: { 'Content-Type': 'application/json' } }));
          xhr.send(init && init.body ? (init.body as any) : null);
        } catch (e) {
          resolve(new Response(JSON.stringify({ message: 'xhr exception' }), { status: 599, headers: { 'Content-Type': 'application/json' } }));
        }
      });

      // Try same-origin relative URL first for local/dev deployments where a proxy is available
      if (relUrl) {
        try {
          console.debug('apiFetch trying same-origin', relUrl, { path, options });
          let relRes = await safeCall(relUrl, { ...options, headers });
          if (!relRes) {
            // fallback to XHR
            relRes = await xhrFetch(relUrl, { ...options, headers });
          }
          console.debug('apiFetch same-origin response', relUrl, relRes && relRes.status);
          if (relRes) {
            if (relRes.ok) {
              return relRes;
            }
            // If same-origin returned a non-ok status (404, etc.), continue to try full URL below
          }
        } catch (e) {
          console.debug('apiFetch same-origin attempt failed for', relUrl, e);
        }
      }

      // Try full API base URL next
      try {
        console.debug('apiFetch trying full URL', fullUrl, { path, options });
        let res = await safeCall(fullUrl, { ...options, headers });
        if (!res) {
          res = await xhrFetch(fullUrl, { ...options, headers });
        }
        console.debug('apiFetch full-url response', fullUrl, res && res.status);
        if (res) {
          return res;
        }
      } catch (err: any) {
        console.debug('apiFetch full-url attempt failed for', fullUrl, err);
      }

      console.debug('apiFetch network error for', fullUrl);
      const body = JSON.stringify({ message: 'network error' });
      return new Response(body, { status: 599, headers: { 'Content-Type': 'application/json' } });
    } catch (fatalErr) {
      console.error('apiFetch fatal error:', fatalErr);
      try {
        return new Response(JSON.stringify({ message: String(fatalErr) }), { status: 599, headers: { 'Content-Type': 'application/json' } });
      } catch (e) {
        throw fatalErr;
      }
    }
  } catch (fatalErr) {
    // As a last resort, ensure we always return a Response object rather than throwing.
    console.error('apiFetch fatal error:', fatalErr);
    try {
      return new Response(JSON.stringify({ message: String(fatalErr) }), { status: 599, headers: { 'Content-Type': 'application/json' } });
    } catch (e) {
      // Unable to create a Response (very unlikely). Re-throw so the caller can see the original problem.
      throw fatalErr;
    }
  }
}

export async function apiFetchWithTimeout(path: string, options: RequestInit = {}, timeoutMs = 15000) {
  // Implement timeout without aborting the fetch signal to avoid AbortError messages from wrapped fetch implementations.
  const timeoutPromise = new Promise<Response>((resolve) => {
    const id = setTimeout(() => {
      resolve(new Response(JSON.stringify({ message: 'timeout' }), { status: 599, headers: { 'Content-Type': 'application/json' } }));
      clearTimeout(id);
    }, timeoutMs);
  });

  try {
    const fetchPromise = apiFetch(path, options);
    const res = await Promise.race([fetchPromise, timeoutPromise]);
    return res as Response;
  } catch (err: any) {
    console.debug('apiFetchWithTimeout network error for', path, err);
    try {
      return new Response(JSON.stringify({ message: err?.message || String(err) }), { status: 599, headers: { 'Content-Type': 'application/json' } });
    } catch (e) {
      return new Response(JSON.stringify({ message: 'network error' }), { status: 599, headers: { 'Content-Type': 'application/json' } });
    }
  }
}
