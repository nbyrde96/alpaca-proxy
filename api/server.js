const https = require("https");
const http = require("http");

const PORT = process.env.PORT || 3000;
const KEY = process.env.ALPACA_KEY;
const SECRET = process.env.ALPACA_SECRET;

http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "*");
  if (req.method === "OPTIONS") { res.writeHead(200); res.end(); return; }

  const url = new URL(req.url, `http://localhost:${PORT}`);
  const alpacaPath = url.searchParams.get("path") || "v2/stocks/snapshots";
  url.searchParams.delete("path");
  const queryString = url.searchParams.toString();
  const alpacaURL = `https://data.alpaca.markets/${alpacaPath}${queryString ? "?" + queryString : ""}`;

  const options = {
    headers: {
      "APCA-API-KEY-ID": KEY,
      "APCA-API-SECRET-KEY": SECRET,
    }
  };

  https.get(alpacaURL, options, (alpacaRes) => {
    let data = "";
    alpacaRes.on("data", chunk => data += chunk);
    alpacaRes.on("end", () => {
      res.writeHead(alpacaRes.statusCode, { "Content-Type": "application/json" });
      res.end(data);
    });
  }).on("error", (e) => {
    res.writeHead(500);
    res.end(JSON.stringify({ error: e.message }));
  });
}).listen(PORT, () => console.log(`Proxy running on port ${PORT}`));
