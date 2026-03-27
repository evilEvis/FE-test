import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BehaviorSubject } from 'rxjs';

class ArticleListComponent {
  articles: any[] = [];
  showDeleteModal = false;
  articleToDelete: any = null;
  isDeleting = false;

  constructor(private articleService: any, private themeService: any) {}

  ngOnInit(): void {
    this.articleService.articles$.subscribe((arts: any[]) => {
      this.articles = [...arts].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    });
  }

  openDeleteModal(article: any, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.articleToDelete = article;
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (this.isDeleting || !this.articleToDelete) return;
    this.isDeleting = true;
    this.articleService.deleteArticle(this.articleToDelete.id);
    this.closeDeleteModal();
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.articleToDelete = null;
    this.isDeleting = false;
  }
}

describe('ArticleListComponent', () => {
  let component: ArticleListComponent;
  let mockService: any;
  let subject: BehaviorSubject<any[]>;

  const mockArticles = [
    { id: '1', title: 'A1', updatedAt: new Date('2024-01-02') },
    { id: '2', title: 'A2', updatedAt: new Date('2024-01-01') }
  ];

  beforeEach(() => {
    subject = new BehaviorSubject(mockArticles);
    mockService = { articles$: subject.asObservable(), deleteArticle: vi.fn() };
    component = new ArticleListComponent(mockService, {});
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load articles', () => {
    component.ngOnInit();
    expect(component.articles.length).toBe(2);
  });

  it('should sort by date', () => {
    component.ngOnInit();
    expect(component.articles[0].updatedAt.getTime()).toBeGreaterThan(component.articles[1].updatedAt.getTime());
  });

  it('should open delete modal', () => {
    const event = new MouseEvent('click');
    const spy = vi.spyOn(event, 'stopPropagation');
    component.openDeleteModal(mockArticles[0], event);
    expect(spy).toHaveBeenCalled();
    expect(component.showDeleteModal).toBe(true);
  });

  it('should delete article', () => {
    component.articleToDelete = mockArticles[0];
    component.confirmDelete();
    expect(mockService.deleteArticle).toHaveBeenCalledWith('1');
    expect(component.showDeleteModal).toBe(false);
  });
});
