function generateOTP(length = 6) {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

const otpStore = {}; // For demo; replace with DB or Redis in production

module.exports = {
  generateOTP,
  otpStore
};
