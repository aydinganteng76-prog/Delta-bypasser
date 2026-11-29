export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { url } = req.query;
  if (!url || !url.startsWith('http')) {
    return res.status(400).json({ success: false, message: 'Link tidak valid bro!' });
  }

  const endpoints = [
    `https://api.bypass.vip/bypass?url=${encodeURIComponent(url)}`,
    `https://bypass.pm/bypass2?url=${encodeURIComponent(url)}`
  ];

  for (const api of endpoints) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const response = await fetch(api, {
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 13) Chrome/134.0.0.0 Mobile' }
      });
      clearTimeout(timeout);

      const data = await response.json();
      const output = data.result || data.destination || data.key;
      if (output) {
        return res.status(200).json({ success: true, result: output });
      }
    } catch (e) {
      continue;
    }
  }

  return res.status(502).json({
    success: false,
    message: 'API resolver lagi sibuk atau tipe link belum didukung.'
  });
}
