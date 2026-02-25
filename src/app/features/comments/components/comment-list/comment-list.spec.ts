import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommentList } from './comment-list';
import { Comment } from '../../../../core/models';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('CommentList', () => {
  let component: CommentList;
  let fixture: ComponentFixture<CommentList>;

  const mockComments: Comment[] = [
    {
      id: 1,
      user: {
        id: 1,
        email: 'user1@blog.com',
        first_name: 'User',
        last_name: 'One',
        team: { id: 1, name: 'Team 1', description: 'Test team', created_at: '2026-01-01', updated_at: '2026-01-01' },
        date_joined: '2026-01-01',
        is_superuser: false,
        is_staff: false,
      },
      post_id: 1,
      content: 'This is the first comment',
      created_at: '2026-02-18T10:00:00Z',
      updated_at: '2026-02-18T10:00:00Z',
    },
    {
      id: 2,
      user: {
        id: 2,
        email: 'user2@blog.com',
        first_name: 'User',
        last_name: 'Two',
        team: { id: 1, name: 'Team 1', description: 'Test team', created_at: '2026-01-01', updated_at: '2026-01-01' },
        date_joined: '2026-01-01',
        is_superuser: false,
        is_staff: false,
      },
      post_id: 1,
      content: 'This is the second comment',
      created_at: '2026-02-18T11:00:00Z',
      updated_at: '2026-02-18T11:00:00Z',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CommentList],
      imports: [MatProgressSpinnerModule, MatIconModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(CommentList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should have default values', () => {
      expect(component.comments).toEqual([]);
      expect(component.isLoading).toBe(false);
    });
  });

  describe('Input Properties', () => {
    it('should accept comments input', () => {
      component.comments = mockComments;
      expect(component.comments).toEqual(mockComments);
    });

    it('should accept isLoading input', () => {
      component.isLoading = true;
      expect(component.isLoading).toBe(true);
    });
  });

  describe('Template Rendering - Loading State', () => {
    it('should show loading spinner when isLoading is true', async () => {
      const newFixture = TestBed.createComponent(CommentList);
      const newComponent = newFixture.componentInstance;
      newComponent.isLoading = true;
      newFixture.detectChanges();
      await newFixture.whenStable();

      const spinner = newFixture.nativeElement.querySelector('.comment-list__loading');
      expect(spinner).toBeTruthy();
    });

    it('should hide loading spinner when isLoading is false', () => {
      const spinner = fixture.nativeElement.querySelector('.comment-list__loading');
      expect(spinner).toBeFalsy();
    });
  });

  describe('Template Rendering - Comments List', () => {
    it('should render comments when provided and not loading', async () => {
      const newFixture = TestBed.createComponent(CommentList);
      const newComponent = newFixture.componentInstance;
      newComponent.comments = mockComments;
      newComponent.isLoading = false;
      newFixture.detectChanges();
      await newFixture.whenStable();

      const items = newFixture.nativeElement.querySelector('.comment-list__items');
      expect(items).toBeTruthy();
    });

    it('should render correct number of comment cards', async () => {
      const newFixture = TestBed.createComponent(CommentList);
      const newComponent = newFixture.componentInstance;
      newComponent.comments = mockComments;
      newComponent.isLoading = false;
      newFixture.detectChanges();
      await newFixture.whenStable();

      const cards = newFixture.nativeElement.querySelectorAll('.comment-card');
      expect(cards.length).toBe(2);
    });

    it('should display comment user email (username only)', async () => {
      const newFixture = TestBed.createComponent(CommentList);
      const newComponent = newFixture.componentInstance;
      newComponent.comments = mockComments;
      newComponent.isLoading = false;
      newFixture.detectChanges();
      await newFixture.whenStable();

      const userElements = newFixture.nativeElement.querySelectorAll('.comment-card__user');
      // Template uses email.split('@')[0], so it shows 'user1' not 'user1@blog.com'
      expect(userElements[0].textContent).toBe('user1');
      expect(userElements[1].textContent).toBe('user2');
    });

    it('should display comment content', async () => {
      const newFixture = TestBed.createComponent(CommentList);
      const newComponent = newFixture.componentInstance;
      newComponent.comments = mockComments;
      newComponent.isLoading = false;
      newFixture.detectChanges();
      await newFixture.whenStable();

      const contentElements = newFixture.nativeElement.querySelectorAll('.comment-card__content');
      expect(contentElements[0].textContent.trim()).toBe('This is the first comment');
      expect(contentElements[1].textContent.trim()).toBe('This is the second comment');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty comments array', () => {
      component.comments = [];
      expect(component.comments).toEqual([]);
    });

    it('should handle single comment', async () => {
      const newFixture = TestBed.createComponent(CommentList);
      const newComponent = newFixture.componentInstance;
      newComponent.comments = [mockComments[0]];
      newComponent.isLoading = false;
      newFixture.detectChanges();
      await newFixture.whenStable();

      const cards = newFixture.nativeElement.querySelectorAll('.comment-card');
      expect(cards.length).toBe(1);
    });

    it('should handle many comments', async () => {
      const manyComments = [...mockComments, ...mockComments.map(c => ({ ...c, id: c.id + 10 }))];
      const newFixture = TestBed.createComponent(CommentList);
      const newComponent = newFixture.componentInstance;
      newComponent.comments = manyComments;
      newComponent.isLoading = false;
      newFixture.detectChanges();
      await newFixture.whenStable();

      const cards = newFixture.nativeElement.querySelectorAll('.comment-card');
      expect(cards.length).toBe(4);
    });
  });

  describe('Accessibility', () => {
    it('should have comment-list wrapper', () => {
      const wrapper = fixture.nativeElement.querySelector('.comment-list');
      expect(wrapper).toBeTruthy();
    });
  });
});
