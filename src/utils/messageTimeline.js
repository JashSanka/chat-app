export function withDateSeparators(messages) {
  const rows = [];
  let previousDate = '';
  messages.forEach((message) => {
    const date = new Date(message.createdAt);
    const dateKey = Number.isNaN(date.getTime()) ? '' : date.toDateString();
    if (dateKey && dateKey !== previousDate) {
      rows.push({ id: `date-${dateKey}`, type: 'date', label: dateLabel(date) });
      previousDate = dateKey;
    }
    rows.push({ id: message.id, type: 'message', message });
  });
  return rows;
}

function dateLabel(date) {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}
