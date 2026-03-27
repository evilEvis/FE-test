import { describe, it, expect, beforeEach, vi } from 'vitest';

class ArticleViewerComponent {
  article: any = null;
  annotations: any[] = [];
  showDeleteModal = false;
  isProcessing = false;

  constructor(private articleService: any, private annotationService: any, private router: any) {}

  loadArticle(article: any): void {
    this.article = article;
  }

  openDeleteModal(): void {
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (this.isProcessing || !this.article) return;
    this.isProcessing = true;
    this.annotationService.deleteAnnotationsByArticleId(this.article.id);
    this.articleService.deleteArticle(this.article.id);
    this.showDeleteModal = false;
    this.router.navigate(['/']);
  }

  editArticle(): void {
    if (this.article) this.router.navigate(['/editor', this.article.id]);
  }
}

describe('ArticleViewerComponent', () => {
  let component: ArticleViewerComponent;
  let mockArticleService: any;
  let mockAnnotationService: any;
  let mockRouter: any;

  const mockArticle = { id: '1', title: 'Test' };

  beforeEach(() => {
    mockArticleService = { deleteArticle: vi.fn() };
    mockAnnotationService = { deleteAnnotationsByArticleId: vi.fn() };
    mockRouter = { navigate: vi.fn() };
    component = new ArticleViewerComponent(mockArticleService, mockAnnotationService, mockRouter);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load article', () => {
    component.loadArticle(mockArticle);
    expect(component.article).toEqual(mockArticle);
  });

  it('should open delete modal', () => {
    component.openDeleteModal();
    expect(component.showDeleteModal).toBe(true);
  });

  it('should delete article', () => {
    component.article = mockArticle;
    component.confirmDelete();
    expect(mockAnnotationService.deleteAnnotationsByArticleId).toHaveBeenCalledWith('1');
    expect(mockArticleService.deleteArticle).toHaveBeenCalledWith('1');
    expect(component.showDeleteModal).toBe(false);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should edit article', () => {
    component.article = mockArticle;
    component.editArticle();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/editor', '1']);
  });
});
