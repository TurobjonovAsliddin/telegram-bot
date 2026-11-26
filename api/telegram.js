module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(200).send('ok');
  if (req.headers['x-telegram-bot-api-secret-token'] !== process.env.SECRET) {
    return res.status(401).send('no');
  }
  try {
    await fetch(process.env.APPS_SCRIPT_URL + '?s=' + encodeURIComponent(process.env.SECRET), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
      redirect: 'follow'
    });
  } catch (e) {}
  return res.status(200).send('ok');
};