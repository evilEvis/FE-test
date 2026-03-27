import { describe, it, expect, beforeEach } from 'vitest';

interface Article {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

class ArticleService {
  private storageKey = 'articles';
  private articles: Article[] = [];

  constructor() { this.load(); }

  private load(): void {
    const stored = localStorage.getItem(this.storageKey);
    this.articles = stored ? JSON.parse(stored) : [];
  }

  private save(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.articles));
  }

  createArticle(article: Omit<Article, 'id' | 'createdAt' | 'updatedAt'>): Article {
    const newArticle: Article = {
      ...article,
      id: Math.random().toString(36),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.articles.push(newArticle);
    this.save();
    return newArticle;
  }

  getArticles(): Article[] { return [...this.articles]; }
  deleteArticle(id: string): void {
    this.articles = this.articles.filter(a => a.id !== id);
    this.save();
  }
}

describe('ArticleService', () => {
  let service: ArticleService;

  beforeEach(() => {
    localStorage.clear();
    service = new ArticleService();
  });

  it('should create article', () => {
    const article = service.createArticle({ title: 'Test', content: 'Content' });
    expect(article.id).toBeDefined();
    expect(article.title).toBe('Test');
  });

  it('should get articles', () => {
    service.createArticle({ title: 'Test1', content: 'C1' });
    service.createArticle({ title: 'Test2', content: 'C2' });
    expect(service.getArticles().length).toBe(2);
  });

  it('should delete article', () => {
    const article = service.createArticle({ title: 'To Delete', content: 'C' });
    service.deleteArticle(article.id);
    expect(service.getArticles().length).toBe(0);
  });
});
