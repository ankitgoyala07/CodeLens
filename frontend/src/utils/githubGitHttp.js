const API_URL = import.meta.env.VITE_API_URL || "/api";

export function githubGitHttp(token) {
  return {
    async request({ url, method = "GET", headers = {}, body, signal }) {
      const chunks = [];
      if (body) for await (const chunk of body) chunks.push(chunk);
      const transportHeaders = { "Content-Type": "application/octet-stream" };
      if (token) transportHeaders["X-GitHub-Token"] = token;
      const protocol = new Headers(headers).get("git-protocol");
      if (protocol) transportHeaders["X-Git-Protocol"] = protocol;
      const query = new URLSearchParams({ url, method });
      const response = await fetch(`${API_URL}/git/transport?${query}`, {
        method: "POST",
        credentials: "include",
        headers: transportHeaders,
        body: new Blob(chunks),
        signal,
      });
      if (!response.ok) {
        let message = response.status === 401 ? "GitHub access denied. Check your token and repository access."
          : response.status === 404 ? "Repository not found or access denied."
          : `GitHub request failed (${response.status}).`;
        if (response.headers.get("content-type")?.includes("application/json")) {
          const data = await response.json();
          message = data.message || message;
        }
        throw new Error(message);
      }
      const bytes = new Uint8Array(await response.arrayBuffer());
      return {
        url, method, headers: Object.fromEntries(response.headers.entries()),
        body: [bytes], statusCode: response.status, statusMessage: response.statusText,
      };
    },
  };
}
