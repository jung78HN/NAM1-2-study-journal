export const categories = ['HTML', 'CSS', 'JavaScript', 'React', '기타'];
export const limits = { title: 80, content: 2000 };
export const emptyEntry = { title: '', category: 'React', content: '' };

export function validateEntry(input) {
  const entry = { title: input.title.trim(), category: input.category, content: input.content.trim() };
  const errors = {};
  if (!entry.title) errors.title = '제목을 입력해 주세요.';
  else if (entry.title.length > limits.title) errors.title = '제목은 80자 이내로 입력해 주세요.';
  if (!categories.includes(entry.category)) errors.category = '올바른 기술을 선택해 주세요.';
  if (!entry.content) errors.content = '학습 내용을 입력해 주세요.';
  else if (entry.content.length > limits.content) errors.content = '학습 내용은 2,000자 이내로 입력해 주세요.';
  return { entry, errors };
}

export function filterEntries(entries, category) {
  return category === 'all' ? entries : entries.filter((entry) => entry.category === category);
}

export function isEntryId(value) {
  return /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}
