import { describe, it, expect, beforeEach } from 'vitest';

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

class AnnotationService {
  private storageKey = 'annotations';
  private annotations: Annotation[] = [];

  constructor() { this.load(); }

  private load(): void {
    const stored = localStorage.getItem(this.storageKey);
    this.annotations = stored ? JSON.parse(stored) : [];
  }

  private save(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.annotations));
  }

  addAnnotation(ann: Omit<Annotation, 'id' | 'createdAt'>): Annotation {
    const newAnn: Annotation = {
      ...ann,
      id: Math.random().toString(36),
      createdAt: new Date()
    };
    this.annotations.push(newAnn);
    this.save();
    return newAnn;
  }

  getByArticleId(articleId: string): Annotation[] {
    return this.annotations.filter(a => a.articleId === articleId);
  }

  deleteByArticleId(articleId: string): void {
    this.annotations = this.annotations.filter(a => a.articleId !== articleId);
    this.save();
  }
}

describe('AnnotationService', () => {
  let service: AnnotationService;

  beforeEach(() => {
    localStorage.clear();
    service = new AnnotationService();
  });

  it('should add annotation', () => {
    const ann = service.addAnnotation({
      articleId: '1', startOffset: 0, endOffset: 5, text: 'text', color: '#fff', note: ''
    });
    expect(ann.id).toBeDefined();
  });

  it('should get by article id', () => {
    service.addAnnotation({ articleId: '1', startOffset: 0, endOffset: 5, text: 't1', color: '#fff', note: '' });
    service.addAnnotation({ articleId: '1', startOffset: 5, endOffset: 10, text: 't2', color: '#fff', note: '' });
    const result = service.getByArticleId('1');
    expect(result.length).toBe(2);
  });

  it('should delete by article id', () => {
    service.addAnnotation({ articleId: '1', startOffset: 0, endOffset: 5, text: 't', color: '#fff', note: '' });
    service.deleteByArticleId('1');
    expect(service.getByArticleId('1').length).toBe(0);
  });
});
