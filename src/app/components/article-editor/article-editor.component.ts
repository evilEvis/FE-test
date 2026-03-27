import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ArticleService } from '../../services/article.service';
import { AnnotationService } from '../../services/annotation.service';
import { ThemeService } from '../../services/theme.service';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { APP_CONSTANTS } from '../../constants/app.constants';

@Component({
  selector: 'app-article-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ThemeToggleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './article-editor.component.html',
  styleUrls: ['./article-editor.component.scss']
})
export class ArticleEditorComponent implements OnInit {
  articleId: string | null = null;
  title = '';
  content = '';
  isNew = true;
  titleTouched = false;
  contentTouched = false;
  readonly maxTitleLength = APP_CONSTANTS.MAX_TITLE_LENGTH;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private articleService: ArticleService,
    private annotationService: AnnotationService,
    private themeService: ThemeService
  ) {}

  ngOnInit(): void {
    this.articleId = this.route.snapshot.paramMap.get('id');
    this.isNew = this.articleId === 'new' || !this.articleId;

    if (!this.isNew && this.articleId && this.articleId !== 'new') {
      this.articleService.getArticleById(this.articleId).subscribe(article => {
        if (article) {
          this.title = article.title;
          this.content = article.content;
        }
      });
    }
  }

  getWordCount(): number {
    if (!this.content.trim()) return 0;
    return this.content.trim().split(/\s+/).length;
  }

  getParagraphCount(): number {
    if (!this.content.trim()) return 0;
    return this.content.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
  }

  isTitleValid(): boolean {
    return this.title.trim().length > 0 && this.title.trim().length <= this.maxTitleLength;
  }

  isContentValid(): boolean {
    return this.content.trim().length > 0;
  }

  isFormValid(): boolean {
    return this.isTitleValid() && this.isContentValid();
  }

  onTitleBlur(): void {
    this.titleTouched = true;
  }

  onContentBlur(): void {
    this.contentTouched = true;
  }

  onTitleInput(): void {
    if (this.title.length > this.maxTitleLength) {
      this.title = this.title.substring(0, this.maxTitleLength);
    }
  }

  selectAll(): void {
    const textarea = document.getElementById('content') as HTMLTextAreaElement;
    if (textarea) textarea.select();
  }

  clearContent(): void {
    if (confirm('Очистить всё содержание?')) {
      this.content = '';
      this.contentTouched = true;
    }
  }

  saveArticle(): void {
    this.titleTouched = true;
    this.contentTouched = true;

    if (!this.isFormValid()) {
      let errorMessage = 'Пожалуйста, заполните следующие поля:\n';
      if (!this.isTitleValid()) {
        if (this.title.trim().length === 0) {
          errorMessage += '- Заголовок статьи (обязательное поле)\n';
        } else if (this.title.length > this.maxTitleLength) {
          errorMessage += `- Заголовок не должен превышать ${this.maxTitleLength} символов (сейчас ${this.title.length})\n`;
        }
      }
      if (!this.isContentValid()) {
        errorMessage += '- Содержание статьи (обязательное поле)\n';
      }
      alert(errorMessage);
      return;
    }

    if (this.isNew) {
      const newArticle = this.articleService.createArticle({
        title: this.title.trim(),
        content: this.content.trim()
      });
      this.router.navigate(['/viewer', newArticle.id]);
    } else if (this.articleId && this.articleId !== 'new') {
      this.articleService.updateArticle(this.articleId, {
        title: this.title.trim(),
        content: this.content.trim()
      });

      if (this.articleId) {
        this.annotationService.deleteAnnotationsByArticleId(this.articleId);
      }

      this.router.navigate(['/viewer', this.articleId]);
    }
  }

  cancel(): void {
    if (this.isNew) {
      this.router.navigate(['/']);
    } else {
      this.router.navigate(['/viewer', this.articleId]);
    }
  }
}
