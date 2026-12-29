import { isFlatProperties } from './event.dto';

describe('isFlatProperties', () => {
  it('accepts small flat objects', () => {
    expect(isFlatProperties({ task_id: 1, status: 'done', ok: true, empty: null })).toBe(
      true,
    );
  });

  it.each([
    ['a list', []],
    ['null', null],
    ['nested data', { a: { b: 1 } }],
    ['Mongo operators', { $gt: 1 }],
    ['dotted keys', { 'a.b': 1 }],
    ['long text', { a: 'x'.repeat(201) }],
    ['too many keys', Object.fromEntries([...'abcdefghijk'].map((key) => [key, 1]))],
  ])('rejects %s', (_name, value) => {
    expect(isFlatProperties(value)).toBe(false);
  });
});
