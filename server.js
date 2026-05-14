const https = require("https");
const http = require("http");

const PORT = process.env.PORT || 3000;
const KEY = process.env.ALPACA_KEY;
const SECRET = process.env.ALPACA_SECRET;

http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    res.writeHead(200);
    res.end();
    return;
  }

  // Parse the incoming URL
  const reqUrl = new URL(req.url, `http://localhost:${PORT}`);
  const params = reqUrl.searchParams;

  // Pull out the Alpaca path, default to snapshots
  const alpacaPath = params.get("path") || "v2/stocks/snapshots";
  params.delete("path");

  // Build the full Alpaca URL with remaining query params
  const queryString = params.toString();
  const alpacaURL = `https://data.alpaca.markets/${alpacaPath}${queryString ? "?" + queryString : ""}`;

  console.log("Proxying to:", alpacaURL);

  const options = {
    headers: {
      "APCA-API-KEY-ID": KEY,
      "APCA-API-SECRET-KEY": SECRET,
      "Accept": "application/json"
    }
  };

  https.get(alpacaURL, options, (alpacaRes) => {
    let data = "";
    alpacaRes.on("data", chunk => data += chunk);
    alpacaRes.on("end", () => {
      res.writeHead(alpacaRes.statusCode, {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      });
      res.end(data);
    });
  }).on("error", (e) => {
    console.error("Proxy error:", e.message);
    res.writeHead(500);
    res.end(JSON.stringify({ error: e.message }));
  });

}).listen(PORT, () => {
  console.log(`Alpaca proxy running on port ${PORT}`);
  console.log(`ALPACA_KEY set: ${!!KEY}`);
  console.log(`ALPACA_SECRET set: ${!!SECRET}`);
});
