const crypto = require("crypto");
const axios = require("axios");

function getWinRateByPrice(price) {
  if (price === 10000) return 30;
  if (price === 20000) return 25;
  if (price === 50000) return 20;
  if (price === 100000) return 15;
  if (price === 200000) return 10;
  if (price === 500000) return 5;
  return 0;
}

function randomSpinResult(price) {
  const winRate = getWinRateByPrice(price);
  const random = Math.floor(Math.random() * 100) + 1;
  return random <= winRate;
}

function hashMD5(input) {
  try {
    return crypto.createHash("md5").update(input).digest("hex");
  } catch (err) {
    throw new Error("MD5 error: " + err.message);
  }
}

async function callBuyCard(value, telco) {
  try {
    const url = `${process.env.API_URL_BUY}&service_code=${telco}&value=${value}`;
        console.error("url", url);
    const response = await axios.post(url);
    if (
      response.status != null &&
      (response.status === "1" || response.status === 1)
    ) {
      return response;
    } else {
      return { status: 3, message: "Rút thất bại", data: null };
    }
  } catch (err) {
    console.error(err);
    return { status: 3, message: "Lỗi parse dữ liệu", data: null };
  }
}

async function callChargingApi({ serial, code, telco, amount }) {
  try {
    const payload = {
      serial,
      code,
      telco,
      amount,
      request_id: Math.random().toString(36).substring(2, 2 + 12),
      partner_id: process.env.PARTNER_ID,
      command: process.env.COMMAND,
    };

    payload.sign = hashMD5(
      process.env.PARTNER_KEY + code.trim() + serial.trim()
    );

    const response = await axios.post(process.env.API_URL_CHARGING, payload, {
      headers: { "Content-Type": "application/json" },
    });

    return String(response.data.status) === "99" ? true : false;
  } catch (err) {
    console.error(err);
    return { status: 3, message: "Lỗi gọi API", data: null };
  }
}

module.exports = { randomSpinResult, callBuyCard, callChargingApi };
