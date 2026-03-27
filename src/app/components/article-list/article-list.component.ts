import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ArticleService } from '../../services/article.service';
import { ThemeService } from '../../services/theme.service';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { ConfirmModalComponent } from '../confirm-modal/confirm-modal.component';
import { Article } from '../../models/article.model';

@Component({
  selector: 'app-article-list',
  standalone: true,
  imports: [CommonModule, RouterModule, ThemeToggleComponent, ConfirmModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './article-list.component.html',
  styleUrls: ['./article-list.component.scss']
})
export class ArticleListComponent implements OnInit {
  articles: Article[] = [];
  showDeleteModal = false;
  articleToDelete: Article | null = null;
  isDeleting = false;

  constructor(
    private articleService: ArticleService,
    private themeService: ThemeService
  ) {}

  ngOnInit(): void {
    this.articleService.articles$.subscribe(articles => {
      this.articles = [...articles].sort((a, b) =>
        b.updatedAt.getTime() - a.updatedAt.getTime()
      );
    });
  }

  trackByArticleId(index: number, article: Article): string {
    return article.id;
  }

  openDeleteModal(article: Article, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.articleToDelete = article;
    this.showDeleteModal = true;
    this.isDeleting = false;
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
