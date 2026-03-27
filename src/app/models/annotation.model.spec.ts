import { describe, it, expect } from 'vitest';

interface Annotation {
  id: string;
  articleId: string;
  startOffset: number;
  endOffset: number;
  text: string;
  color: string;
  note: string;
  createdAt: Date;
}

describe('Annotation Model', () => {
  it('should create annotation', () => {
    const annotation: Annotation = {
      id: '1',
      articleId: 'art-1',
      startOffset: 0,
      endOffset: 5,
      text: 'text',
      color: '#ff0000',
      note: 'note',
      createdAt: new Date()
    };
    expect(annotation.id).toBe('1');
    expect(annotation.text).toBe('text');
  });

  it('should have valid offsets', () => {
    const annotation: Annotation = {
      id: '1',
      articleId: 'art-1',
      startOffset: 5,
      endOffset: 10,
      text: 'text',
      color: '#ff0000',
      note: '',
      createdAt: new Date()
    };
    expect(annotation.startOffset).toBeLessThan(annotation.endOffset);
  });
});
