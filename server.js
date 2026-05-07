import express from "express";

const app = express();

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
  "Accept": "text/html,application/json;q=0.9,*/*;q=0.8",
};

function normalize(url) {
  try {
    if (!url) return null;
    if (!url.startsWith("http")) url = "https://" + url;
    return new URL(url).toString();
  } catch {
    return null;
  }
}

app.get("/proxy", async (req, res) => {
  const target = normalize(req.query.url);
  if (!target) return res.send("Invalid URL");

  try {
    const response = await fetch(target, {
      headers: HEADERS,
      redirect: "follow",
    });

    const type = response.headers.get("content-type") || "";

    // HTML rewrite (basic educational proxy behavior)
    if (type.includes("text/html")) {
      let html = await response.text();

      const origin = new URL(target).origin;

      html = html.replace(
        /(href|src)="(https?:\/\/[^"]+)"/g,
        (m, a, u) => `${a}="/proxy?url=${encodeURIComponent(u)}"`
      );

      return res.send(html);
    }

    // everything else
    const buffer = await response.arrayBuffer();
    res.setHeader("content-type", type);
    res.send(Buffer.from(buffer));
  } catch (err) {
    res.status(500).send("Proxy error: " + err.message);
  }
});

app.listen(3000, () => {
  console.log("Educational proxy running");
});
