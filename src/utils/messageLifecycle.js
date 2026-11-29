const MESSAGE_STATUS = Object.freeze({ SENDING: 'sending', SENT: 'sent', FAILED: 'failed' });
const FAILURE_RATE = 0.2;

function simulateDeliveryOutcome(random = Math.random) {
  return random() < FAILURE_RATE ? MESSAGE_STATUS.FAILED : MESSAGE_STATUS.SENT;
}

function isMessageStatus(value) {
  return Object.values(MESSAGE_STATUS).includes(value);
}

module.exports = { MESSAGE_STATUS, FAILURE_RATE, simulateDeliveryOutcome, isMessageStatus };
