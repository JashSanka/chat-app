const hoursAgo = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
export const mockChats = [
  { id: 'maya', name: 'Maya Chen', unread: 2, updatedAt: hoursAgo(0.2), messages: [{ id: 'm1', sender: 'them', text: 'Found that little coffee spot you mentioned ☕', createdAt: hoursAgo(1) }, { id: 'm2', sender: 'me', text: 'Yes! Their cinnamon rolls are so good', createdAt: hoursAgo(0.8) }, { id: 'm3', sender: 'them', text: 'We should go this weekend!', createdAt: hoursAgo(0.2) }] },
  { id: 'leo', name: 'Leo Martinez', unread: 0, updatedAt: hoursAgo(2), messages: [{ id: 'l1', sender: 'me', text: 'How did the presentation go?', createdAt: hoursAgo(3) }, { id: 'l2', sender: 'them', text: 'Really well, thanks for asking! 🎉', createdAt: hoursAgo(2) }] },
  { id: 'team', name: 'Olivia Park', unread: 0, updatedAt: hoursAgo(6), messages: [{ id: 'o1', sender: 'them', text: 'I sent over the photos from yesterday', createdAt: hoursAgo(6) }] },
  { id: 'sam', name: 'Sam Wilson', unread: 0, updatedAt: hoursAgo(24), messages: [{ id: 's1', sender: 'me', text: 'Game night next Friday?', createdAt: hoursAgo(26) }, { id: 's2', sender: 'them', text: 'Count me in! 🎮', createdAt: hoursAgo(24) }] },
  { id: 'nina', name: 'Nina Patel', unread: 1, updatedAt: hoursAgo(28), messages: [{ id: 'n1', sender: 'them', text: 'Your book recommendation was perfect', createdAt: hoursAgo(28) }] },
  { id: 'eli', name: 'Eli Brooks', unread: 0, updatedAt: hoursAgo(52), messages: [] }
];
