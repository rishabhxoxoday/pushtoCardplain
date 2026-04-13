require("dotenv").config();
const express = require("express");
const crypto = require("crypto");
const path = require("path");
const https = require("https");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const ACCESS_KEY = process.env.TROLLEY_ACCESS_KEY;
const SECRET_KEY = process.env.TROLLEY_SECRET_KEY;
const TROLLEY_API_BASE = "https://api.trolley.com";

// Helper: make Trolley API request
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

// API: Create a test recipient in Trolley
app.post("/api/create-recipient", async (req, res) => {
  try {
    const { email, firstName, lastName, dob, street, city, region, postalCode, country, governmentId } = req.body;
    const refId = "xoxo_" + crypto.randomBytes(8).toString("hex");

    // Start with basic fields that always work
    const recipientBody = {
      type: "individual",
      firstName: firstName || "Rishabh",
      lastName: lastName || "Kumar",
      email: email,
      referenceId: refId,
    };

    // Try creating with KYC fields first, fall back to basic if it fails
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
      console.log("Recipient creation with KYC failed, retrying with basic fields:", JSON.stringify(result.data));
      result = await trolleyRequest("POST", "/v1/recipients", {
        type: "individual",
        firstName: firstName || "Rishabh",
        lastName: lastName || "Kumar",
        email: email,
        referenceId: refId,
      });
    }

    if (result.status >= 200 && result.status < 300) {
      res.json({
        ok: true,
        recipientId: result.data.recipient?.id,
        referenceId: refId,
        email: email,
        complianceStatus: result.data.recipient?.compliance?.status || result.data.recipient?.complianceStatus || "pending",
      });
    } else {
      res.json({ ok: false, error: result.data });
    }
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// API: Generate signed Trolley widget URL
app.post("/api/widget-url", (req, res) => {
  try {
    const { email, refId } = req.body;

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
    res.json({ ok: true, widgetUrl });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Serve pages
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public", "email.html")));
app.get("/reward", (req, res) => res.sendFile(path.join(__dirname, "public", "reward.html")));
app.get("/redeem", (req, res) => res.sendFile(path.join(__dirname, "public", "redeem.html")));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Demo running at http://localhost:${PORT}`);
});
