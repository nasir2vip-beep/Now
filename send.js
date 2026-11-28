export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return res.status(500).json({ ok: false, error: "Server is not configured" });
  }

  const { photos, code } = req.body || {};
  if (!Array.isArray(photos) || photos.length !== 2) {
    return res.status(400).json({ ok: false, error: "Exactly two approved photos are required" });
  }

  // Limit payload size and accept only JPEG data URLs.
  for (const photo of photos) {
    if (typeof photo !== "string" || !photo.startsWith("data:image/jpeg;base64,") || photo.length > 8_000_000) {
      return res.status(400).json({ ok: false, error: "Invalid photo format or size" });
    }
  }

  try {
    const caption = `دو عکس با تأیید کاربر ارسال شد.\nکد لینک: ${String(code || "بدون کد").slice(0, 80)}`;
    const media = photos.map((data, index) => {
      const base64 = data.split(",")[1];
      const buffer = Buffer.from(base64, "base64");
      return {
        type: "photo",
        media: `attach://photo${index + 1}.jpg`,
        ...(index === 0 ? { caption } : {})
      };
    });

    const form = new FormData();
    form.append("chat_id", chatId);
    form.append("media", JSON.stringify(media));
    photos.forEach((data, index) => {
      const buffer = Buffer.from(data.split(",")[1], "base64");
      form.append(`photo${index + 1}.jpg`, new Blob([buffer], { type: "image/jpeg" }), `photo${index + 1}.jpg`);
    });

    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMediaGroup`, {
      method: "POST",
      body: form
    });
    const result = await tg.json();
    if (!tg.ok || !result.ok) {
      return res.status(502).json({ ok: false, error: "Telegram could not deliver the photos" });
    }
    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(500).json({ ok: false, error: "Unexpected sending error" });
  }
}
