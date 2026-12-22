import { useRef, useState } from 'react';
import { categories, limits, validateEntry } from '../lib/entryRules.js';
import { requestMessage } from '../lib/supabase.js';
import { Button, EntryCard, ErrorState, Field } from './ui.jsx';

export function EntryForm({ initial, onSave, cancelTo }) {
  const [values, setValues] = useState({ title: initial.title, category: initial.category, content: initial.content });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const pending = useRef(false);

  function change(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;
    const { entry, errors: validation } = validateEntry(values);
    setErrors(validation);
    setMessage('');
    const firstInvalid = Object.keys(validation)[0];
    // 검증 실패 시 첫 오류 입력칸으로 이동하고 저장 요청 전에 종료한다.
    if (firstInvalid) {
      event.currentTarget.elements.namedItem(firstInvalid)?.focus();
      return;
    }
    pending.current = true;
    // 검증을 통과한 제출은 요청이 끝날 때까지 입력과 저장 버튼을 잠근다.
    setSubmitting(true);
    try {
      await onSave(entry);
    } catch (error) {
      setMessage(requestMessage(error, '기록을 저장하지 못했습니다. 입력 내용은 유지됩니다. 다시 시도해 주세요.'));
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  }

  return <div className="editor">
    <form onSubmit={submit} noValidate aria-busy={submitting}>
      {message && <ErrorState message={message} inline />}
      <Field name="title" label="제목" required maxLength={limits.title}
        value={values.title} onChange={change} error={errors.title} disabled={submitting} />
      <Field name="category" label="기술" required value={values.category} onChange={change}
        error={errors.category} disabled={submitting}
        options={categories.map((value) => ({ value, label: value }))} />
      <Field name="content" label="학습 내용" required multiline rows={7} maxLength={limits.content}
        value={values.content} onChange={change} error={errors.content} disabled={submitting} />
      <div className="actions">
        <Button type="submit" disabled={submitting}>{submitting ? '저장 중…' : '기록 저장'}</Button>
        <Button to={cancelTo} tone="secondary">취소</Button>
      </div>
    </form>
    <aside aria-label="미리보기">
      <p className="eyebrow">미리보기</p>
      <EntryCard preview entry={{ ...values, title: values.title.trim() || '기록 제목', content: values.content.trim() || '입력한 내용이 여기에 표시됩니다.' }} />
    </aside>
  </div>;
}
