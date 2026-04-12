const crypto = require("crypto");

const ACCESS_KEY = process.env.TROLLEY_ACCESS_KEY;
const SECRET_KEY = process.env.TROLLEY_SECRET_KEY;

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  try {
    const { email, refId } = JSON.parse(event.body);

    const paramObj = {
      ts: Math.floor(Date.now() / 1000).toString(),
      key: ACCESS_KEY,
      email: email,
      hideEmail: "true",
      roEmail: "true",
      locale: "en",
      products: "pay",
    };
    if (refId) paramObj.refid = refId;
    const params = new URLSearchParams(paramObj);

    const querystring = params.toString().replace(/\+/g, "%20");
    const signature = crypto
      .createHmac("sha256", SECRET_KEY)
      .update(querystring)
      .digest("hex");

    const widgetUrl = `https://widget.trolley.com?${querystring}&sign=${signature}`;
    return { statusCode: 200, body: JSON.stringify({ ok: true, widgetUrl }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ ok: false, error: err.message }) };
  }
};
