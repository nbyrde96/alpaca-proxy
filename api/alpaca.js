export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "*");
  if (req.method === "OPTIONS") return res.status(200).end();

  const path = req.query.path || "v2/stocks/snapshots";
  const query = new URLSearchParams(req.query);
  query.delete("path");

  const url = `https://data.alpaca.markets/${path}?${query}`;
  const alpacaRes = await fetch(url, {
    headers: {
      "APCA-API-KEY-ID": process.env.ALPACA_KEY,
      "APCA-API-SECRET-KEY": process.env.ALPACA_SECRET,
    }
  });

  const data = await alpacaRes.json();
  res.status(alpacaRes.status).json(data);
}
