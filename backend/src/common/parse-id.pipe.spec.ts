import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { ParseIdPipe } from './parse-id.pipe.js';

const pipe = new ParseIdPipe();
const parse = (value: string) =>
  pipe.transform(value, { type: 'param', data: 'id' });

describe('ParseIdPipe', () => {
  it('accepts a normal id', async () => {
    expect(await parse('5')).toBe(5);
  });

  it('accepts the largest integer id', async () => {
    expect(await parse('2147483647')).toBe(2147483647);
  });

  it.each(['0', '-3', '2147483648', '99999999999', 'abc'])(
    'rejects %s with a 400',
    async (value) => {
      await expect(parse(value)).rejects.toBeInstanceOf(BadRequestException);
    },
  );
});
