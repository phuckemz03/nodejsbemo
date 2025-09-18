const { callChargingApi, callBuyCard, randomSpinResult } = require('../services/spinService');

function formatTelco(telco) {
  return telco.trim().toUpperCase();
}

exports.spin = async (req, res) => {
  try {
    const requestSpin = req.body;
    const chargingOk = await callChargingApi(requestSpin);
    if (!chargingOk) return res.json({ status: 2, message: 'Nạp thẻ thất bại', data: null });

    if (!randomSpinResult(Number(requestSpin.amount)))
      return res.json({ status: 3, message: 'Chúc bạn may mắn lần sau', data: null });

    const buyResult = await callBuyCard(requestSpin.amount, formatTelco(requestSpin.telco));
    res.json(buyResult);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 3, message: 'Lỗi server', data: null });
  }
};