import { Component, OnInit, OnDestroy, ElementRef, ViewChild, ChangeDetectionStrategy, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ArticleService } from '../../services/article.service';
import { AnnotationService } from '../../services/annotation.service';
import { ThemeService } from '../../services/theme.service';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { ConfirmModalComponent } from '../confirm-modal/confirm-modal.component';
import { NotificationModalComponent } from '../notification-modal/notification-modal.component';
import { Article } from '../../models/article.model';
import { Annotation } from '../../models/annotation.model';
import { COLORS } from '../../constants/app.constants';

@Component({
  selector: 'app-article-viewer',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ThemeToggleComponent, ConfirmModalComponent, NotificationModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './article-viewer.component.html',
  styleUrls: ['./article-viewer.component.scss']
})
export class ArticleViewerComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('contentContainer') contentContainer!: ElementRef;

  article: Article | null = null;
  annotations: Annotation[] = [];
  selectedText = '';
  selectedRange: Range | null = null;
  showAnnotationModal = false;
  showDeleteModal = false;
  showNotificationModal = false;
  notificationTitle = '';
  notificationMessage = '';
  notificationType: 'warning' | 'error' | 'success' = 'warning';
  isProcessing = false;
  annotationNote = '';
  selectedColor = COLORS[0].value;
  colors = COLORS;
  isLoading = true;

  private tooltipElement: HTMLElement | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private articleService: ArticleService,
    private annotationService: AnnotationService,
    private themeService: ThemeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    console.log('Article ID:', id);

    if (id) {
      this.articleService.getArticleById(id).subscribe(article => {
        console.log('Article received:', article);
        if (article) {
          this.article = article;
          this.loadAnnotations();
          this.cdr.markForCheck();
        } else {
          console.log('Article not found');
          this.router.navigate(['/']);
        }
      });
    }
  }

  ngAfterViewInit(): void {
    console.log('View initialized, container:', this.contentContainer);
    // Если статья уже загружена, рендерим контент
    if (this.article && this.contentContainer) {
      this.renderContent();
    }
  }

  ngOnDestroy(): void {
    this.removeTooltipElement();
  }

  private loadAnnotations(): void {
    if (this.article) {
      this.annotationService.getAnnotationsByArticleId(this.article.id).subscribe(annotations => {
        this.annotations = annotations;
        console.log('Annotations loaded:', annotations.length);
        this.renderContent();
        this.cdr.markForCheck();
      });
    }
  }

  private renderContent(): void {
    if (!this.contentContainer) {
      console.log('Container not ready');
      return;
    }

    if (!this.article) {
      console.log('Article not loaded');
      return;
    }

    const container = this.contentContainer.nativeElement;
    const text = this.article.content;

    console.log('Rendering content, text length:', text?.length);
    console.log('Text content:', text);

    // Очищаем контейнер
    container.innerHTML = '';

    if (!text || text.trim() === '') {
      container.innerHTML = '<p style="color: gray; padding: 20px; text-align: center;">Текст статьи отсутствует</p>';
      console.log('No text content');
      this.isLoading = false;
      this.cdr.markForCheck();
      return;
    }

    // Если нет аннотаций, просто выводим текст
    if (this.annotations.length === 0) {
      const textDiv = document.createElement('div');
      textDiv.style.whiteSpace = 'pre-wrap';
      textDiv.style.wordBreak = 'break-word';
      textDiv.style.lineHeight = '1.8';
      textDiv.style.fontSize = '1rem';
      textDiv.textContent = text;
      container.appendChild(textDiv);
      console.log('Text displayed without annotations');
      this.isLoading = false;
      this.cdr.markForCheck();
      return;
    }

    try {
      // Сортируем аннотации
      const sortedAnnotations = [...this.annotations].sort((a, b) => a.startOffset - b.startOffset);
      let lastIndex = 0;

      for (const annotation of sortedAnnotations) {
        // Добавляем обычный текст до аннотации
        if (annotation.startOffset > lastIndex && annotation.startOffset <= text.length) {
          const textNode = document.createTextNode(text.substring(lastIndex, annotation.startOffset));
          container.appendChild(textNode);
        }

        // Создаем спан для аннотированного текста
        if (annotation.startOffset < text.length && annotation.endOffset <= text.length) {
          const span = document.createElement('span');
          span.className = 'annotated-text';
          span.textContent = text.substring(annotation.startOffset, annotation.endOffset);
          span.style.background = `linear-gradient(120deg, ${annotation.color}20 0%, ${annotation.color}40 100%)`;
          span.style.borderLeft = `3px solid ${annotation.color}`;
          span.style.cursor = 'pointer';
          span.style.padding = '2px 4px';
          span.style.borderRadius = '4px';
          span.style.display = 'inline-block';
          span.setAttribute('data-note', annotation.note);

          // Добавляем обработчики событий
          span.addEventListener('mouseenter', (e) => this.showTooltip(e, annotation.note));
          span.addEventListener('mouseleave', () => this.hideTooltip());

          container.appendChild(span);
        }
        lastIndex = annotation.endOffset;
      }

      // Добавляем оставшийся текст после последней аннотации
      if (lastIndex < text.length) {
        const textNode = document.createTextNode(text.substring(lastIndex));
        container.appendChild(textNode);
      }

      console.log('Content rendered with annotations');
    } catch (error) {
      console.error('Error rendering content:', error);
      container.innerHTML = `<p style="color: red; padding: 20px;">Ошибка при отображении статьи: ${error}</p>`;
    }

    this.isLoading = false;
    this.cdr.markForCheck();
  }

  showTooltip(event: MouseEvent, note: string): void {
    const target = event.target as HTMLElement;
    const rect = target.getBoundingClientRect();

    this.createTooltipElement(note, rect.left + (rect.width / 2), rect.top - 50);
  }

  hideTooltip(): void {
    this.removeTooltipElement();
  }

  private createTooltipElement(text: string, x: number, y: number): void {
    this.removeTooltipElement();

    const tooltip = document.createElement('div');
    tooltip.style.position = 'fixed';
    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
    tooltip.style.transform = 'translateX(-50%)';
    tooltip.style.zIndex = '999999';
    tooltip.style.pointerEvents = 'none';

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const bgColor = isDark ? '#1e293b' : '#1f2937';
    const textColor = isDark ? '#f1f5f9' : '#ffffff';
    const borderColor = isDark ? '#334155' : '#374151';

    tooltip.innerHTML = `
      <div style="background: ${bgColor}; color: ${textColor}; padding: 8px 12px; border-radius: 8px; font-size: 13px; font-weight: 500; max-width: 250px; word-wrap: break-word; display: flex; align-items: center; gap: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.3); border: 1px solid ${borderColor};">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style="flex-shrink: 0;">
          <path d="M13 16H12V12H11M12 8H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" style="color: #6366f1;"/>
        </svg>
        <span style="color: ${textColor};">${this.escapeHtml(text)}</span>
      </div>
      <div style="position: absolute; bottom: -5px; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 5px solid ${bgColor};"></div>
    `;

    document.body.appendChild(tooltip);
    this.tooltipElement = tooltip;
  }

  private removeTooltipElement(): void {
    if (this.tooltipElement) {
      this.tooltipElement.remove();
      this.tooltipElement = null;
    }
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  onTextSelect(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target.classList.contains('annotated-text')) return;

    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;

    const selectedText = selection.toString().trim();
    if (selectedText.length === 0) return;

    const range = selection.getRangeAt(0);
    const container = this.contentContainer?.nativeElement;

    if (!container || !container.contains(range.commonAncestorContainer)) return;

    // Проверяем, не выделен ли текст внутри аннотации
    let isInsideAnnotation = false;
    let node: Node | null = range.commonAncestorContainer;
    while (node && node !== container) {
      if (node.nodeType === Node.ELEMENT_NODE && (node as Element).classList?.contains('annotated-text')) {
        isInsideAnnotation = true;
        break;
      }
      node = node.parentNode;
    }

    if (isInsideAnnotation) {
      this.showNotification('Внимание', 'Нельзя создавать аннотацию на уже аннотированном тексте', 'warning');
      selection.removeAllRanges();
      return;
    }

    this.selectedText = selectedText;
    this.selectedRange = range.cloneRange();
    this.showAnnotationModal = true;
    this.cdr.markForCheck();

    selection.removeAllRanges();
  }

  saveAnnotation(): void {
    if (!this.selectedRange || !this.article || !this.selectedText) {
      this.closeModal();
      return;
    }

    const container = this.contentContainer.nativeElement;
    const fullText = this.article.content;

    const startOffset = this.getTextOffset(container, this.selectedRange.startContainer, this.selectedRange.startOffset);
    const endOffset = this.getTextOffset(container, this.selectedRange.endContainer, this.selectedRange.endOffset);

    if (startOffset < 0 || endOffset > fullText.length || startOffset >= endOffset) {
      this.showNotification('Ошибка', 'Не удалось определить границы выделенного текста', 'error');
      this.closeModal();
      return;
    }

    const overlapping = this.annotations.some(a =>
      (startOffset >= a.startOffset && startOffset < a.endOffset) ||
      (endOffset > a.startOffset && endOffset <= a.endOffset) ||
      (startOffset <= a.startOffset && endOffset >= a.endOffset)
    );

    if (overlapping) {
      this.showNotification(
        'Невозможно создать аннотацию',
        'Этот фрагмент текста уже аннотирован или пересекается с существующей аннотацией',
        'warning'
      );
      this.closeModal();
      return;
    }

    this.annotationService.addAnnotation({
      articleId: this.article.id,
      startOffset,
      endOffset,
      text: this.selectedText,
      color: this.selectedColor,
      note: this.annotationNote
    });

    this.showNotification('Успешно', 'Аннотация успешно создана', 'success');
    this.loadAnnotations();
    this.closeModal();
  }

  private getTextOffset(container: HTMLElement, node: Node, offset: number): number {
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
    let currentOffset = 0;
    let currentNode: Text | null;

    while (currentNode = walker.nextNode() as Text) {
      if (currentNode === node) return currentOffset + offset;
      currentOffset += currentNode.textContent?.length || 0;
    }
    return 0;
  }

  deleteAnnotation(annotationId: string, event: Event): void {
    event.stopPropagation();
    if (confirm('Удалить эту аннотацию?')) {
      this.annotationService.deleteAnnotation(annotationId);
      this.loadAnnotations();
    }
  }

  editArticle(): void {
    if (this.article) this.router.navigate(['/editor', this.article.id]);
  }

  openDeleteModal(): void {
    this.showDeleteModal = true;
    this.isProcessing = false;
    this.cdr.markForCheck();
  }

  confirmDelete(): void {
    if (this.isProcessing || !this.article) return;

    this.isProcessing = true;
    const articleId = this.article.id;
    this.annotationService.deleteAnnotationsByArticleId(articleId);
    this.articleService.deleteArticle(articleId);
    this.closeDeleteModal();
    this.router.navigate(['/']);
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.showAnnotationModal = false;
    this.selectedText = '';
    this.selectedRange = null;
    this.annotationNote = '';
    this.selectedColor = COLORS[0].value;
    window.getSelection()?.removeAllRanges();
    this.cdr.markForCheck();
  }

  showNotification(title: string, message: string, type: 'warning' | 'error' | 'success'): void {
    this.notificationTitle = title;
    this.notificationMessage = message;
    this.notificationType = type;
    this.showNotificationModal = true;
    this.cdr.markForCheck();

    if (type === 'success') {
      setTimeout(() => this.closeNotification(), 3000);
    }
  }

  closeNotification(): void {
    this.showNotificationModal = false;
    this.cdr.markForCheck();
  }
}
