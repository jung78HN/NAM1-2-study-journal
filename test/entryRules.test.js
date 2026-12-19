import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyEntry, filterEntries, isEntryId, validateEntry } from '../src/lib/entryRules.js';

test('공백만 입력하면 제목과 내용에 오류가 생긴다', () => {
  const { errors } = validateEntry({ ...emptyEntry, title: '  ', content: '\n' });
  assert.deepEqual(Object.keys(errors), ['title', 'content']);
});

test('저장 데이터의 앞뒤 공백을 지우고 폼 데이터는 유지한다', () => {
  const input = { title: ' React ', category: 'React', content: '\n useState \n' };
  assert.deepEqual(validateEntry(input), {
    entry: { title: 'React', category: 'React', content: 'useState' },
    errors: {},
  });
  assert.equal(input.title, ' React ');
});

test('길이 제한과 허용 기술을 확인한다', () => {
  const { errors } = validateEntry({ title: 'a'.repeat(81), category: 'SQL', content: 'b'.repeat(2001) });
  assert.deepEqual(Object.keys(errors), ['title', 'category', 'content']);
  assert.deepEqual(validateEntry({ title: '가'.repeat(80), category: '기타', content: '나'.repeat(2000) }).errors, {});
});

test('전체/기술별/결과 없음 필터를 구분한다', () => {
  const entries = [{ category: 'React' }, { category: 'CSS' }, { category: 'React' }];
  assert.equal(filterEntries(entries, 'all'), entries);
  assert.deepEqual(filterEntries(entries, 'React'), [entries[0], entries[2]]);
  assert.deepEqual(filterEntries(entries, 'HTML'), []);
});

test('상세 요청 전에 주소의 UUID 형식을 검사한다', () => {
  assert.equal(isEntryId('86a8a01b-43e6-4d96-8cd8-7526ea892724'), true);
  assert.equal(isEntryId('123'), false);
  assert.equal(isEntryId(undefined), false);
});
