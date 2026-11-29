const MAX_MESSAGE_LENGTH = 2000;

function normalizeMessageText(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/\u0000/g, '').trim().slice(0, MAX_MESSAGE_LENGTH);
}

module.exports = { MAX_MESSAGE_LENGTH, normalizeMessageText };
