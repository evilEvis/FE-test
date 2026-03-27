import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { Article } from '../models/article.model';
import { StorageService } from './storage.service';
import { AnnotationService } from './annotation.service';
import { APP_CONSTANTS } from '../constants/app.constants';

@Injectable({ providedIn: 'root' })
export class ArticleService {
  private readonly STORAGE_KEY = APP_CONSTANTS.STORAGE_KEYS.ARTICLES;
  private articlesSubject = new BehaviorSubject<Article[]>([]);
  public articles$ = this.articlesSubject.asObservable();

  constructor(
    private storage: StorageService,
    private annotationService: AnnotationService
  ) {
    this.loadArticles();
    this.annotationService.annotations$.subscribe(() => {
      this.updateAnnotationsCount();
    });
  }

  private loadArticles(): void {
    const articles = this.storage.get<Article[]>(this.STORAGE_KEY) || [];
    this.articlesSubject.next(articles.map(a => ({
      ...a,
      createdAt: new Date(a.createdAt),
      updatedAt: new Date(a.updatedAt)
    })));
    this.updateAnnotationsCount();
  }

  private saveArticles(articles: Article[]): void {
    this.storage.set(this.STORAGE_KEY, articles);
    this.articlesSubject.next(articles);
    this.updateAnnotationsCount();
  }

  private updateAnnotationsCount(): void {
    const articles = this.articlesSubject.value;
    const annotations = this.annotationService.getCurrentAnnotations();

    const articlesWithCount = articles.map(article => ({
      ...article,
      annotationsCount: annotations.filter(a => a.articleId === article.id).length
    }));

    this.articlesSubject.next(articlesWithCount);
  }

  getArticles() {
    return this.articles$;
  }

  getArticleById(id: string) {
    return this.articles$.pipe(
      map(articles => articles.find(a => a.id === id))
    );
  }

  createArticle(article: Omit<Article, 'id' | 'createdAt' | 'updatedAt' | 'annotationsCount'>): Article {
    const newArticle: Article = {
      ...article,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
      annotationsCount: 0
    };
    const current = this.articlesSubject.value;
    this.saveArticles([...current, newArticle]);
    return newArticle;
  }

  updateArticle(id: string, updates: Partial<Article>): void {
    const current = this.articlesSubject.value;
    const index = current.findIndex(a => a.id === id);
    if (index !== -1) {
      const updated = {
        ...current[index],
        ...updates,
        updatedAt: new Date()
      };
      current[index] = updated;
      this.saveArticles([...current]);
    }
  }

  deleteArticle(id: string): void {
    const current = this.articlesSubject.value;
    this.saveArticles(current.filter(a => a.id !== id));
    this.annotationService.deleteAnnotationsByArticleId(id);
  }
}
