const MAX_BASE64_LENGTH = 4_000_000;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const apiKey = process.env.IMGBB_API_KEY?.trim();
  if (!apiKey) {
    return res.status(503).json({
      error: 'Image hosting is not configured. Set IMGBB_API_KEY in Vercel.',
    });
  }

  const match =
    typeof req.body?.image === 'string'
      ? req.body.image.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/)
      : null;
  if (!match) {
    return res.status(400).json({ error: 'A compressed JPEG image is required.' });
  }
  if (match[1].length > MAX_BASE64_LENGTH) {
    return res.status(413).json({ error: 'The compressed image is too large.' });
  }

  try {
    const formData = new FormData();
    formData.append('image', match[1]);
    const upstream = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        body: formData,
      }
    );
    const result = await upstream.json();
    if (!upstream.ok || result?.success !== true || typeof result?.data?.url !== 'string') {
      return res.status(502).json({ error: 'Image hosting could not store the image.' });
    }

    return res.status(200).json({ url: result.data.url });
  } catch {
    return res.status(502).json({ error: 'Image hosting is currently unavailable.' });
  }
}
