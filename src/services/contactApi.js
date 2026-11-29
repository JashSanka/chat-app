const CONTACTS_URL = 'https://jsonplaceholder.typicode.com/users';
const DEFAULT_TIMEOUT_MS = 8000;

function validateContacts(payload) {
  if (!Array.isArray(payload)) throw new Error('The contact service returned an invalid response.');
  const contacts = payload.filter((user) => user && Number.isInteger(user.id) && typeof user.name === 'string'
    && user.name.trim() && typeof user.email === 'string' && user.email.includes('@'))
    .map((user) => ({ id: String(user.id), name: user.name.trim(), email: user.email.trim(), company: typeof user.company?.name === 'string' ? user.company.name : '' }));
  if (!contacts.length) throw new Error('The contact service did not return any valid contacts.');
  return contacts;
}

async function fetchContacts({ fetchImpl = global.fetch, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  if (typeof fetchImpl !== 'function') throw new Error('Network requests are unavailable on this device.');
  const controller = new AbortController();
  let timeoutId;
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      controller.abort();
      reject(new Error('Contact request timed out. Please try again.'));
    }, timeoutMs);
  });
  try {
    const response = await Promise.race([fetchImpl(CONTACTS_URL, { signal: controller.signal }), timeout]);
    if (!response?.ok) throw new Error(`Contact service returned HTTP ${response?.status || 'error'}.`);
    return validateContacts(await response.json());
  } catch (error) {
    if (error.message?.includes('timed out')) throw error;
    if (error.message?.startsWith('The contact service')) throw error;
    if (error.message?.startsWith('Contact service returned')) throw error;
    throw new Error('Could not load contacts. Check your connection and try again.');
  } finally {
    clearTimeout(timeoutId);
  }
}

module.exports = { CONTACTS_URL, DEFAULT_TIMEOUT_MS, validateContacts, fetchContacts };
