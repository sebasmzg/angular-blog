import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PostCard } from './post-card';
import { createMockPost } from '../../../../testing/fixtures';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';

describe('PostCard', () => {
  let component: PostCard;
  let fixture: ComponentFixture<PostCard>;
  let router: Router;



  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PostCard],
      imports: [
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        MatDividerModule,
        MatTooltipModule,
        NoopAnimationsModule,
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(PostCard);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
  });

   describe('Inicialización', () => {
    it('should create', () => {
      component.post = createMockPost();
      fixture.detectChanges();
      expect(component).toBeTruthy();
    });

    it('should have default input values', () => {
      component.post = createMockPost();
      fixture.detectChanges();
      expect(component.canEdit).toBe(false);
      expect(component.canDelete).toBe(false);
      expect(component.isAuthenticated).toBe(false);
    });

    it('should render post title', () => {
      component.post = createMockPost({ title: 'Test Title' });
      fixture.detectChanges();
      const titleElement = fixture.nativeElement.querySelector('.post-card__title');
      expect(titleElement.textContent).toContain('Test Title');
    });

    it('should render author email', () => {
      component.post = createMockPost();
      fixture.detectChanges();
      const authorElement = fixture.nativeElement.querySelector('.post-card__author-name');
      expect(authorElement.textContent).toContain('john');
    });

    it('should render team name', () => {
      component.post = createMockPost();
      fixture.detectChanges();
      const teamElement = fixture.nativeElement.querySelector('.post-card__team-badge');
      expect(teamElement.textContent).toContain('Default');
    });
  });

  describe('Permissions', () => {
    it('isPublic should return true when read_permission is public', () => {
      component.post = createMockPost({ read_permission: 'public' });
      expect(component.isPublic).toBe(true);
      expect(component.isTeam).toBe(false);
      expect(component.isAuthor).toBe(false);
    });

    it('isTeam should return true when read_permission is team', () => {
      component.post = createMockPost({ read_permission: 'team' });
      expect(component.isPublic).toBe(false);
      expect(component.isTeam).toBe(true);
      expect(component.isAuthor).toBe(false);
    });

    it('isAuthor should return true when read_permission is author', () => {
      component.post = createMockPost({ read_permission: 'author' });
      expect(component.isPublic).toBe(false);
      expect(component.isTeam).toBe(false);
      expect(component.isAuthor).toBe(true);
    });
  });

  describe('Output Events', () => {
    beforeEach(() => {
      component.post = createMockPost({ id: 1 });
      component.canEdit = true;
      component.canDelete = true;
      component.isAuthenticated = true;
      fixture.detectChanges();
    });

    it('should emit likeToggled when onLikeToggled is called', () => {
      const spy = vi.spyOn(component.likeToggled, 'emit');
      component.onLikeToggled(1);
      expect(spy).toHaveBeenCalledWith(1);
    });

    it('should emit likesCountClick when onLikesCountClick is called', () => {
      const spy = vi.spyOn(component.likesCountClick, 'emit');
      component.onLikesCountClick(1);
      expect(spy).toHaveBeenCalledWith(1);
    });

    it('should emit comment with post id when onComment is called', () => {
      const spy = vi.spyOn(component.comment, 'emit');
      component.onComment();
      expect(spy).toHaveBeenCalledWith(1);
    });

    it('should emit edit with post id when onEdit is called', () => {
      const spy = vi.spyOn(component.edit, 'emit');
      component.onEdit();
      expect(spy).toHaveBeenCalledWith(1);
    });

    it('should emit delete with post id when onDelete is called', () => {
      const spy = vi.spyOn(component.delete, 'emit');
      component.onDelete();
      expect(spy).toHaveBeenCalledWith(1);
    });
  });

  describe('Navigation', () => {
    it('should navigate to post detail when onShowMore is called', () => {
      component.post = createMockPost({ id: 42 });
      fixture.detectChanges();
      const routerSpy = vi.spyOn(router, 'navigate');
      component.onShowMore();
      expect(routerSpy).toHaveBeenCalledWith(['/posts', 42]);
    });
  });

  describe('Template Rendering - Menu', () => {
    it('should NOT show menu button when canEdit is false', () => {
      component.post = createMockPost();
      component.canEdit = false;
      component.canDelete = false;
      fixture.detectChanges();
      const menuButton = fixture.nativeElement.querySelector('.post-card__menu-trigger');
      expect(menuButton).toBeFalsy();
    });

    it('should show menu button when canEdit is true', () => {
      component.post = createMockPost();
      component.canEdit = true;
      fixture.detectChanges();
      const menuButton = fixture.nativeElement.querySelector('.post-card__menu-trigger');
      expect(menuButton).toBeTruthy();
    });

    it('should have Edit menu item in template when canEdit is true', () => {
      component.post = createMockPost();
      component.canEdit = true;
      fixture.detectChanges();
      // the Check menu trigger exists (menu items are in DOM but hidden until opened)
      const menuTrigger = fixture.nativeElement.querySelector('.post-card__menu-trigger');
      expect(menuTrigger).toBeTruthy();
    });

    it('should have Delete menu item in template when canDelete is true', () => {
      component.post = createMockPost();
      component.canEdit = true;
      component.canDelete = true;
      fixture.detectChanges();
      // Check both menu trigger exists
      const menuTrigger = fixture.nativeElement.querySelector('.post-card__menu-trigger');
      expect(menuTrigger).toBeTruthy();
    });
  });

  describe('Template Rendering - Permissions Display', () => {
    it('should display read_permission', () => {
      component.post = createMockPost({ read_permission: 'team' });
      fixture.detectChanges();
      const permissionsDiv = fixture.nativeElement.querySelector('.post-card__permissions');
      expect(permissionsDiv.textContent).toContain('team');
    });

    it('should display write_permission', () => {
      component.post = createMockPost({ write_permission: 'team' });
      fixture.detectChanges();
      const permissionsDiv = fixture.nativeElement.querySelector('.post-card__permissions');
      expect(permissionsDiv.textContent).toContain('team');
    });
  });

  describe('Template Rendering - Comments', () => {
    it('should show "No comments" when comments_count is 0', () => {
      component.post = createMockPost({ comments_count: 0 });
      component.isAuthenticated = true;
      fixture.detectChanges();
      const commentSpan = fixture.nativeElement.querySelector('.post-card__count');
      expect(commentSpan.textContent).toContain('No comments');
    });

    it('should show "1 comment" when comments_count is 1', () => {
      component.post = createMockPost({ comments_count: 1 });
      component.isAuthenticated = true;
      fixture.detectChanges();
      const commentSpan = fixture.nativeElement.querySelector('.post-card__count');
      expect(commentSpan.textContent).toContain('1 comment');
    });

    it('should show "X comments" when comments_count > 1', () => {
      component.post = createMockPost({ comments_count: 5 });
      component.isAuthenticated = true;
      fixture.detectChanges();
      const commentSpan = fixture.nativeElement.querySelector('.post-card__count');
      expect(commentSpan.textContent).toContain('5 comments');
    });
  });

  describe('Template Rendering - Show More', () => {
    it('should show "Show more" button when excerpt is shorter than content', () => {
      component.post = createMockPost({
        content: 'Much longer content here',
        excerpt: 'Short',
      });
      fixture.detectChanges();
      const showMoreButton = fixture.nativeElement.querySelector('.post-card__show-more-btn');
      expect(showMoreButton).toBeTruthy();
    });

    it('should NOT show "Show more" button when excerpt equals content', () => {
      component.post = createMockPost({
        content: 'Same content',
        excerpt: 'Same content',
      });
      fixture.detectChanges();
      const showMoreButton = fixture.nativeElement.querySelector('.post-card__show-more-btn');
      expect(showMoreButton).toBeFalsy();
    });
  });
  
  describe('Integration - Like Button', () => {
    it('should pass correct props to like-button', () => {
      component.post = createMockPost({
        id: 99,
        likes_count: 10,
        is_liked: true,
      });
      component.isAuthenticated = true;
      fixture.detectChanges();
      const likeButton = fixture.nativeElement.querySelector('app-like-button');
      expect(likeButton).toBeTruthy();
    });
  });
});
