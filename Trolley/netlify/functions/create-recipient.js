const crypto = require("crypto");
const https = require("https");

const ACCESS_KEY = process.env.TROLLEY_ACCESS_KEY;
const SECRET_KEY = process.env.TROLLEY_SECRET_KEY;
const TROLLEY_API_BASE = "https://api.trolley.com";

function trolleyRequest(method, endpoint, body) {
  return new Promise((resolve, reject) => {
    const timestamp = Math.floor(Date.now() / 1000);
    const bodyStr = body ? JSON.stringify(body) : "";
    const message = `${timestamp}\n${method}\n${endpoint}\n${bodyStr}\n`;
    const signature = crypto
      .createHmac("sha256", SECRET_KEY)
      .update(message)
      .digest("hex");

    const url = new URL(endpoint, TROLLEY_API_BASE);
    const options = {
      hostname: url.hostname,
      path: url.pathname,
      method: method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `prsign ${ACCESS_KEY}:${signature}`,
        "X-PR-Timestamp": timestamp.toString(),
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on("error", reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  try {
    const { email, firstName, lastName, dob, street, city, region, postalCode, country, governmentId } = JSON.parse(event.body);
    const refId = "xoxo_" + crypto.randomBytes(8).toString("hex");

    const recipientBody = {
      type: "individual",
      firstName: firstName || "Rishabh",
      lastName: lastName || "Kumar",
      email: email,
      referenceId: refId,
    };

    if (dob) recipientBody.dob = dob;
    if (governmentId) recipientBody.governmentId = governmentId;
    if (street || city || region || postalCode || country) {
      recipientBody.address = {};
      if (street) recipientBody.address.street1 = street;
      if (city) recipientBody.address.city = city;
      if (region) recipientBody.address.region = region;
      if (postalCode) recipientBody.address.postalCode = postalCode;
      if (country) recipientBody.address.country = country;
    }

    let result = await trolleyRequest("POST", "/v1/recipients", recipientBody);

    // If KYC fields caused rejection, retry with just basic fields
    if (result.status >= 400) {
      result = await trolleyRequest("POST", "/v1/recipients", {
        type: "individual",
        firstName: firstName || "Rishabh",
        lastName: lastName || "Kumar",
        email: email,
        referenceId: refId,
      });
    }

    if (result.status >= 200 && result.status < 300) {
      return {
        statusCode: 200,
        body: JSON.stringify({
          ok: true,
          recipientId: result.data.recipient?.id,
          referenceId: refId,
          email: email,
          complianceStatus: result.data.recipient?.compliance?.status || result.data.recipient?.complianceStatus || "pending",
        }),
      };
    } else {
      return { statusCode: 200, body: JSON.stringify({ ok: false, error: result.data }) };
    }
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ ok: false, error: err.message }) };
  }
};
