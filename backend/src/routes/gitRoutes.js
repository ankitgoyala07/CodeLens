import { Router, raw } from "express";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const router = Router();

router.post("/transport", raw({ type: "application/octet-stream", limit: "64mb" }), async (req, res) => {
  let target;
  try {
    target = new URL(req.query.url);
  } catch {
    return res.status(400).json({ message: "Invalid GitHub Git URL." });
  }
  const method = req.query.method;
  const match = target.pathname.match(/^\/[\w.-]+\/[\w.-]+(?:\.git)?\/(info\/refs|git-upload-pack|git-receive-pack)$/);
  const service = target.searchParams.get("service");
  const validRequest = match && (
    (method === "GET" && match[1] === "info/refs" && ["git-upload-pack", "git-receive-pack"].includes(service) && [...target.searchParams.keys()].length === 1) ||
    (method === "POST" && ["git-upload-pack", "git-receive-pack"].includes(match[1]) && !target.search)
  );
  if (target.protocol !== "https:" || target.host !== "github.com" || target.username || target.password || !validRequest) {
    return res.status(400).json({ message: "Only GitHub Git requests are supported." });
  }
  const token = req.get("X-GitHub-Token");
  if (token && (token.length > 1024 || /[\r\n]/.test(token))) {
    return res.status(400).json({ message: "Invalid GitHub token." });
  }
  const gitService = method === "GET" ? service : match[1];
  const headers = { Accept: `application/x-${gitService}-${method === "GET" ? "advertisement" : "result"}` };
  if (method === "POST") headers["Content-Type"] = `application/x-${gitService}-request`;
  if (token) headers.Authorization = `Basic ${Buffer.from(`x-access-token:${token}`).toString("base64")}`;
  if (req.get("X-Git-Protocol") === "version=2") headers["Git-Protocol"] = "version=2";
  try {
    const upstream = await fetch(target, {
      method,
      headers,
      body: method === "POST" ? req.body : undefined,
      redirect: "error",
      signal: AbortSignal.timeout(120000),
    });
    res.status(upstream.status);
    const contentType = upstream.headers.get("content-type");
    if (contentType) res.set("Content-Type", contentType);
    if (!upstream.body) return res.end();
    await pipeline(Readable.fromWeb(upstream.body), res);
  } catch {
    if (!res.headersSent) return res.status(502).json({ message: "Could not connect to GitHub. Check the repository URL and try again." });
    res.destroy();
  }
});

export default router;
