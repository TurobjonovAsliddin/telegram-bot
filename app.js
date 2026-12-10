const crypto = require('crypto');

module.exports = async (req, res) => {
  const { BOT_TOKEN, APPS_SCRIPT_URL, APP_SECRET } = process.env;
  if (req.method !== 'POST') return res.status(405).end();
  if (!BOT_TOKEN || !APPS_SCRIPT_URL || !APP_SECRET)
    return res.json({ error: 'Vercel sozlamalari to‘liq emas.' });

  // So'rov rostdan Telegramdan kelganini tekshirish
  const p = new URLSearchParams((req.body && req.body.initData) || '');
  const hash = p.get('hash');
  p.delete('hash');
  const text = [...p].map(([k, v]) => k + '=' + v).sort().join('\n');
  const key = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  const sign = crypto.createHmac('sha256', key).update(text).digest('hex');
  const fresh = Date.now() / 1000 - Number(p.get('auth_date')) < 86400;
  if (sign !== hash || !fresh)
    return res.json({ error: 'Ilovani bot ichidan qayta oching.' });

  try {
    const r = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      body: JSON.stringify({
        app: true, secret: APP_SECRET,
        userId: JSON.parse(p.get('user')).id, view: req.body.view
      })
    });
    res.json(await r.json());
  } catch (e) {
    res.json({ error: 'Google Sheets javob bermadi. Apps Script deployini tekshiring.' });
  }
};
