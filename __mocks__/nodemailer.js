// __mocks__/nodemailer.js
module.exports = {
  createTransport: jest.fn(() => ({
    sendMail: jest.fn().mockResolvedValue(true),
  })),
};
