import assert from "node:assert/strict";
import { onRequest } from "../functions/_middleware.js";
import worker from "./cli-http.mjs";

const request = (url, ua = "curl/8", method = "GET") =>
  new Request(url, { method, headers: { "user-agent": ua } });
const page = req => onRequest({ request: req, next: () => new Response("browser html") });
const https = await page(request("https://dieight.com/"));
const http = await worker.fetch(request("http://dieight.com/"));
const card = await https.text();
assert.match(card, /blockcolc\.dieight\.com/);
assert.equal(await http.text(), card);
assert.equal((await worker.fetch(request("http://dieight.com/", "curl", "HEAD"))).body, null);
assert.equal(await (await page(request("https://dieight.com/", "Mozilla/5.0"))).text(), "browser html");
for (const req of [
  request("http://dieight.com/", "Mozilla/5.0"),
  request("http://dieight.com/", "curl", "POST"),
  request("http://dieight.com/blog/?x=1"),
  request("http://dieight.com/?format=ansi", "Mozilla/5.0"),
  request("http://www.dieight.com/"),
]) {
  const res = await worker.fetch(req);
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), req.url.replace(/^http:\/\/(www\.)?/, "https://"));
}
console.log("Card, browser, methods, redirect target and query checks passed.");
