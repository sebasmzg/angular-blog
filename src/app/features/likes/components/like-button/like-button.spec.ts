import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikeButton } from './like-button';
import { MatIconModule } from '@angular/material/icon';

describe('LikeButton', () => {
  let component: LikeButton;
  let fixture: ComponentFixture<LikeButton>;
  let compiled: HTMLElement;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LikeButton],
      imports: [MatIconModule]
    }).compileComponents();
    fixture = TestBed.createComponent(LikeButton);
    component = fixture.componentInstance;
    compiled = fixture.nativeElement;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Inputs - Default Values', () => {
    it('should have default likesCount of 0', () => {
      expect(component.likesCount).toBe(0);
    });
    it('should have default isLiked of false', () => {
      expect(component.isLiked).toBe(false);
    });
    it('should have default isAuthenticated of false', () => {
      expect(component.isAuthenticated).toBe(false);
    });
  });

  describe('Rendering - Like Button State', () => {
    it('should display "favorite_border" icon when not liked', () => {
      component.isAuthenticated = true;
      component.isLiked = false;
      fixture.detectChanges();
      const icon = compiled.querySelector('.like-button__btn mat-icon');
      expect(icon?.textContent?.trim()).toBe('favorite_border');
    });
    it('should display "favorite" icon when liked', () => {
      component.isAuthenticated = true;
      component.isLiked = true;
      fixture.detectChanges();
      const icon = compiled.querySelector('.like-button__btn mat-icon');
      expect(icon?.textContent?.trim()).toBe('favorite');
    });
    it('should add "like-button__btn--active" class when liked', () => {
      component.isAuthenticated = true;
      component.isLiked = true;
      fixture.detectChanges();
      const button = compiled.querySelector('.like-button__btn');
      expect(button?.classList.contains('like-button__btn--active')).toBe(true);
    });
    it('should NOT have "like-button__btn--active" class when not liked', () => {
      component.isAuthenticated = true;
      component.isLiked = false;
      fixture.detectChanges();
      const button = compiled.querySelector('.like-button__btn');
      expect(button?.classList.contains('like-button__btn--active')).toBe(false);
    });
    it('should display correct aria-label when not liked', () => {
      component.isAuthenticated = true;
      component.isLiked = false;
      fixture.detectChanges();
      const button = compiled.querySelector('.like-button__btn');
      expect(button?.getAttribute('aria-label')).toBe('Like post');
    });
    it('should display correct aria-label when liked', () => {
      component.isAuthenticated = true;
      component.isLiked = true;
      fixture.detectChanges();
      const button = compiled.querySelector('.like-button__btn');
      expect(button?.getAttribute('aria-label')).toBe('Unlike post');
    });
  });

  describe('Rendering - Likes Count', () => {
    it('should display likesCount of 0', () => {
      component.likesCount = 0;
      fixture.detectChanges();
      const count = compiled.querySelector('.like-button__count span');
      expect(count?.textContent?.trim()).toBe('No likes');
    });
    it('should display likesCount of 42', () => {
      component.likesCount = 42;
      fixture.detectChanges();
      const count = compiled.querySelector('.like-button__count span');
      expect(count?.textContent?.trim()).toBe('42 Likes');
    });
    it('should display correct aria-label for count button', () => {
      component.likesCount = 5;
      fixture.detectChanges();
      const button = compiled.querySelector('.like-button__count');
      expect(button?.getAttribute('aria-label')).toBe('View 5 likes');
    });
  });

  describe('User Interaction - Like Button Click', () => {
    it('should emit likeToggled with postId when like button clicked (authenticated)', () => {
      component.postId = 123;
      component.isAuthenticated = true;
      fixture.detectChanges();
      const emitSpy = vi.spyOn(component.likeToggled, 'emit');
      const button = compiled.querySelector('.like-button__btn') as HTMLButtonElement;
      button.click();
      expect(emitSpy).toHaveBeenCalledWith(123);
      expect(emitSpy).toHaveBeenCalledTimes(1);
    });
    it('should emit likeToggled with postId when like button clicked (not authenticated)', () => {
      // Note: When not authenticated, the button is not rendered in the template (*ngIf="isAuthenticated")
      // So we test the component method directly instead of clicking the button
      component.postId = 456;
      component.isAuthenticated = false;
      const emitSpy = vi.spyOn(component.likeToggled, 'emit');
      
      // Call the method directly since button won't exist in template when not authenticated
      component.onLikeClick();
      
      expect(emitSpy).toHaveBeenCalledWith(456);
      expect(emitSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('User Interaction - Count Button Click', () => {
    it('should emit likesCountClick with postId when count button clicked', () => {
      component.postId = 789;
      fixture.detectChanges();
      const emitSpy = vi.spyOn(component.likesCountClick, 'emit');
      const button = compiled.querySelector('.like-button__count') as HTMLButtonElement;
      button.click();
      expect(emitSpy).toHaveBeenCalledWith(789);
      expect(emitSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Methods', () => {
    it('onLikeClick should emit postId', () => {
      component.postId = 999;
      const emitSpy = vi.spyOn(component.likeToggled, 'emit');
      component.onLikeClick();
      expect(emitSpy).toHaveBeenCalledWith(999);
    });
    it('onLikesCountClick should emit postId', () => {
      component.postId = 888;
      const emitSpy = vi.spyOn(component.likesCountClick, 'emit');
      component.onLikesCountClick();
      expect(emitSpy).toHaveBeenCalledWith(888);
    });
  });

  // ============================================
  // Edge Cases - Likes Count Singular/Plural
  // ============================================
  describe('Edge Cases - Likes Count Display', () => {
    it('should display "1 Like" when likesCount is 1', () => {
      component.likesCount = 1;
      fixture.detectChanges();
      const count = compiled.querySelector('.like-button__count span');
      expect(count?.textContent?.trim()).toBe('1 Like');
    });

    it('should display "No likes" when likesCount is 0', () => {
      component.likesCount = 0;
      fixture.detectChanges();
      const count = compiled.querySelector('.like-button__count span');
      expect(count?.textContent?.trim()).toBe('No likes');
    });

    it('should display "1000 Likes" for large numbers', () => {
      component.likesCount = 1000;
      fixture.detectChanges();
      const count = compiled.querySelector('.like-button__count span');
      expect(count?.textContent?.trim()).toBe('1000 Likes');
    });
  });

  // ============================================
  // Edge Cases - Different postId Values
  // ============================================
  describe('Edge Cases - postId', () => {
    it('should emit correct postId of 1', () => {
      component.postId = 1;
      component.isAuthenticated = true;
      const emitSpy = vi.spyOn(component.likeToggled, 'emit');
      component.onLikeClick();
      expect(emitSpy).toHaveBeenCalledWith(1);
    });

    it('should emit correct postId of 99999', () => {
      component.postId = 99999;
      component.isAuthenticated = true;
      const emitSpy = vi.spyOn(component.likeToggled, 'emit');
      component.onLikeClick();
      expect(emitSpy).toHaveBeenCalledWith(99999);
    });
  });

  // ============================================
  // Edge Cases - Authentication State Combinations
  // ============================================
  describe('Edge Cases - Authentication State Combinations', () => {
    it('should show like button when authenticated', () => {
      component.isAuthenticated = true;
      fixture.detectChanges();
      const button = compiled.querySelector('.like-button__btn');
      expect(button).toBeTruthy();
    });

    it('should NOT show like button when not authenticated', () => {
      component.isAuthenticated = false;
      fixture.detectChanges();
      const button = compiled.querySelector('.like-button__btn');
      expect(button).toBeFalsy();
    });

    it('should show count button when not authenticated', () => {
      component.isAuthenticated = false;
      fixture.detectChanges();
      const countButton = compiled.querySelector('.like-button__count');
      expect(countButton).toBeTruthy();
    });

    it('should show count button when authenticated', () => {
      component.isAuthenticated = true;
      fixture.detectChanges();
      const countButton = compiled.querySelector('.like-button__count');
      expect(countButton).toBeTruthy();
    });
  });

  // ============================================
  // Edge Cases - Like State Combinations
  // ============================================
  describe('Edge Cases - Like State Combinations', () => {
    it('should have correct icon and class when liked and authenticated', () => {
      component.isAuthenticated = true;
      component.isLiked = true;
      fixture.detectChanges();
      
      const icon = compiled.querySelector('.like-button__btn mat-icon');
      const button = compiled.querySelector('.like-button__btn');
      
      expect(icon?.textContent?.trim()).toBe('favorite');
      expect(button?.classList.contains('like-button__btn--active')).toBe(true);
      expect(button?.getAttribute('aria-label')).toBe('Unlike post');
    });

    it('should have correct icon and class when not liked and authenticated', () => {
      component.isAuthenticated = true;
      component.isLiked = false;
      fixture.detectChanges();
      
      const icon = compiled.querySelector('.like-button__btn mat-icon');
      const button = compiled.querySelector('.like-button__btn');
      
      expect(icon?.textContent?.trim()).toBe('favorite_border');
      expect(button?.classList.contains('like-button__btn--active')).toBe(false);
      expect(button?.getAttribute('aria-label')).toBe('Like post');
    });
  });

  // ============================================
  // Edge Cases - Accessibility
  // ============================================
  describe('Edge Cases - Accessibility', () => {
    it('should have proper button types', () => {
      component.isAuthenticated = true;
      fixture.detectChanges();
      
      const likeButton = compiled.querySelector('.like-button__btn');
      const countButton = compiled.querySelector('.like-button__count');
      
      expect(likeButton?.getAttribute('type')).toBe('button');
      expect(countButton?.getAttribute('type')).toBe('button');
    });

    it('should have dynamic aria-label for count with 0 likes', () => {
      component.likesCount = 0;
      fixture.detectChanges();
      expect(compiled.querySelector('.like-button__count')?.getAttribute('aria-label')).toBe('View 0 likes');
    });

    it('should have dynamic aria-label for count with 1 like', () => {
      component.likesCount = 1;
      fixture.detectChanges();
      expect(compiled.querySelector('.like-button__count')?.getAttribute('aria-label')).toBe('View 1 likes');
    });

    it('should have dynamic aria-label for count with 100 likes', () => {
      component.likesCount = 100;
      fixture.detectChanges();
      expect(compiled.querySelector('.like-button__count')?.getAttribute('aria-label')).toBe('View 100 likes');
    });
  });

  // ============================================
  // Edge Cases - Multiple Rapid Clicks
  // ============================================
  describe('Edge Cases - Multiple Interactions', () => {
    it('should emit multiple times for multiple onLikeClick calls', () => {
      component.postId = 100;
      component.isAuthenticated = true;
      const emitSpy = vi.spyOn(component.likeToggled, 'emit');
      
      component.onLikeClick();
      component.onLikeClick();
      component.onLikeClick();
      
      expect(emitSpy).toHaveBeenCalledTimes(3);
      expect(emitSpy).toHaveBeenCalledWith(100);
    });

    it('should emit likesCountClick multiple times for multiple clicks', () => {
      component.postId = 200;
      const emitSpy = vi.spyOn(component.likesCountClick, 'emit');
      
      component.onLikesCountClick();
      component.onLikesCountClick();
      
      expect(emitSpy).toHaveBeenCalledTimes(2);
      expect(emitSpy).toHaveBeenCalledWith(200);
    });
  });
});
