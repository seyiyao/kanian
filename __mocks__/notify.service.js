// __mocks__/notify.service.js
module.exports = {
  sendNotification: jest.fn(async () => {
    console.log('📨 [Mock] sendNotification aufgerufen');
  }),
};
