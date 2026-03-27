import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Annotation } from '../models/annotation.model';
import { StorageService } from './storage.service';
import { APP_CONSTANTS } from '../constants/app.constants';

@Injectable({ providedIn: 'root' })
export class AnnotationService {
  private readonly STORAGE_KEY = APP_CONSTANTS.STORAGE_KEYS.ANNOTATIONS;
  private annotationsSubject = new BehaviorSubject<Annotation[]>([]);
  public annotations$ = this.annotationsSubject.asObservable();

  constructor(private storage: StorageService) {
    this.loadAnnotations();
  }

  private loadAnnotations(): void {
    const annotations = this.storage.get<Annotation[]>(this.STORAGE_KEY) || [];
    this.annotationsSubject.next(annotations.map(a => ({
      ...a,
      createdAt: new Date(a.createdAt)
    })));
  }

  private saveAnnotations(annotations: Annotation[]): void {
    this.storage.set(this.STORAGE_KEY, annotations);
    this.annotationsSubject.next(annotations);
  }

  getCurrentAnnotations(): Annotation[] {
    return this.annotationsSubject.value;
  }

  getAnnotationsByArticleId(articleId: string): Observable<Annotation[]> {
    return new Observable(subscriber => {
      this.annotations$.subscribe(annotations => {
        subscriber.next(annotations.filter(a => a.articleId === articleId));
      });
    });
  }

  addAnnotation(annotation: Omit<Annotation, 'id' | 'createdAt'>): Annotation {
    const newAnnotation: Annotation = {
      ...annotation,
      id: crypto.randomUUID(),
      createdAt: new Date()
    };
    const current = this.annotationsSubject.value;
    this.saveAnnotations([...current, newAnnotation]);
    return newAnnotation;
  }

  updateAnnotation(id: string, updates: Partial<Annotation>): void {
    const current = this.annotationsSubject.value;
    const index = current.findIndex(a => a.id === id);
    if (index !== -1) {
      current[index] = { ...current[index], ...updates };
      this.saveAnnotations([...current]);
    }
  }

  deleteAnnotation(id: string): void {
    const current = this.annotationsSubject.value;
    this.saveAnnotations(current.filter(a => a.id !== id));
  }

  deleteAnnotationsByArticleId(articleId: string): void {
    const current = this.annotationsSubject.value;
    this.saveAnnotations(current.filter(a => a.articleId !== articleId));
  }
}
