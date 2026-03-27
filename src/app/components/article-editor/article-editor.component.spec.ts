import { describe, it, expect, beforeEach, vi } from 'vitest';

class ArticleEditorComponent {
  title = '';
  content = '';
  isNew = true;
  titleTouched = false;
  contentTouched = false;
  maxTitleLength = 100;

  constructor(private router: any, private articleService: any) {}

  isTitleValid(): boolean {
    return this.title.trim().length > 0 && this.title.trim().length <= this.maxTitleLength;
  }

  isContentValid(): boolean {
    return this.content.trim().length > 0;
  }

  isFormValid(): boolean {
    return this.isTitleValid() && this.isContentValid();
  }

  onTitleInput(): void {
    if (this.title.length > this.maxTitleLength) {
      this.title = this.title.substring(0, this.maxTitleLength);
    }
  }

  saveArticle(): void {
    this.titleTouched = true;
    this.contentTouched = true;
    if (!this.isFormValid()) return;

    if (this.isNew) {
      const article = this.articleService.createArticle({ title: this.title, content: this.content });
      this.router.navigate(['/viewer', article.id]);
    }
  }

  getWordCount(): number {
    if (!this.content.trim()) return 0;
    return this.content.trim().split(/\s+/).length;
  }
}

describe('ArticleEditorComponent', () => {
  let component: ArticleEditorComponent;
  let mockRouter: any;
  let mockService: any;

  beforeEach(() => {
    mockRouter = { navigate: vi.fn() };
    mockService = { createArticle: vi.fn().mockReturnValue({ id: 'new-id' }) };
    component = new ArticleEditorComponent(mockRouter, mockService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should validate form', () => {
    component.title = '';
    component.content = '';
    expect(component.isFormValid()).toBe(false);

    component.title = 'Title';
    component.content = 'Content';
    expect(component.isFormValid()).toBe(true);
  });

  it('should limit title length', () => {
    component.title = 'A'.repeat(150);
    component.onTitleInput();
    expect(component.title.length).toBe(100);
  });

  it('should count words', () => {
    component.content = 'This is a test';
    expect(component.getWordCount()).toBe(4);
  });

  it('should save article', () => {
    component.title = 'Title';
    component.content = 'Content';
    component.saveArticle();
    expect(mockService.createArticle).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalled();
  });
});
