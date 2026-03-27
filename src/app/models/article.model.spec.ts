import { describe, it, expect } from 'vitest';

interface Article {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  annotationsCount?: number;
}

describe('Article Model', () => {
  it('should create article with required fields', () => {
    const article: Article = {
      id: '1',
      title: 'Test',
      content: 'Content',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    expect(article.id).toBe('1');
    expect(article.title).toBe('Test');
  });

  it('should have optional annotationsCount', () => {
    const article: Article = {
      id: '1',
      title: 'Test',
      content: 'Content',
      createdAt: new Date(),
      updatedAt: new Date(),
      annotationsCount: 5
    };
    expect(article.annotationsCount).toBe(5);
  });
});
