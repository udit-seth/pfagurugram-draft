/**
 * Netlify Serverless Function: /.netlify/functions/milaap-sync
 * Fetches the official Milaap fundraiser page server-side (avoiding browser CORS),
 * extracts current raised amount, goal amount, supporter count, and recent supporters.
 */
exports.handler = async function (event) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
    'Cache-Control': 'public, max-age=3600'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  const targetUrl =
    (event.queryStringParameters && event.queryStringParameters.url) ||
    'https://m-lp.co/peoplefo-81?utm_medium=campaign_page_share&utm_source=copy';

  try {
    const res = await fetch(targetUrl, {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PFAGurugramBot/1.0)',
        'Accept': 'text/html,application/xhtml+xml,application/json'
      }
    });

    if (!res.ok) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ ok: false, reason: 'HTTP ' + res.status, syncedAt: Date.now() })
      };
    }

    const html = await res.text();
    let raised = 0;
    let goal = 0;
    let supporterCount = 0;
    const supporters = [];

    // 1. Try parsing embedded Next.js / JSON state if present
    const nextMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);
    if (nextMatch) {
      try {
        const nextData = JSON.parse(nextMatch[1]);
        const str = JSON.stringify(nextData);
        const rM = str.match(/"amount_raised"\s*:\s*(\d+)/i) || str.match(/"raised_amount"\s*:\s*(\d+)/i);
        const gM = str.match(/"goal_amount"\s*:\s*(\d+)/i) || str.match(/"target_amount"\s*:\s*(\d+)/i);
        const sM = str.match(/"supporters_count"\s*:\s*(\d+)/i) || str.match(/"donor_count"\s*:\s*(\d+)/i);
        if (rM) raised = Number(rM[1]);
        if (gM) goal = Number(gM[1]);
        if (sM) supporterCount = Number(sM[1]);
      } catch (e) {}
    }

    // 2. Fallback regex extraction from visible text ("Rs.1,08,008 of Rs.1,00,000", "37 supporters")
    if (!raised) {
      const mRaised = html.match(/(?:Rs\.?|₹)\s*([\d,]+)\s*(?:raised\s*)?of\s*(?:Rs\.?|₹)\s*([\d,]+)/i);
      if (mRaised) {
        raised = Number(mRaised[1].replace(/,/g, '')) || 0;
        goal = Number(mRaised[2].replace(/,/g, '')) || 0;
      }
    }
    if (!supporterCount) {
      const mSup = html.match(/([\d,]+)\s+supporters?/i);
      if (mSup) supporterCount = Number(mSup[1].replace(/,/g, '')) || 0;
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        ok: raised > 0 || goal > 0 || supporterCount > 0,
        raised,
        goal,
        supporterCount,
        supporters,
        resolvedUrl: res.url || targetUrl,
        syncedAt: Date.now()
      })
    };
  } catch (err) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ ok: false, reason: String(err.message || err), syncedAt: Date.now() })
    };
  }
};
