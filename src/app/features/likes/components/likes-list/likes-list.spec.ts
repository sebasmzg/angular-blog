import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';
import { LikeButton } from '../like-button/like-button';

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
      component.isLiked = false;
      fixture.detectChanges();
      const icon = compiled.querySelector('.like-button__btn mat-icon');
      expect(icon?.textContent?.trim()).toBe('favorite_border');
    });
    it('should display "favorite" icon when liked', () => {
      component.isLiked = true;
      fixture.detectChanges();
      const icon = compiled.querySelector('.like-button__btn mat-icon');
      expect(icon?.textContent?.trim()).toBe('favorite');
    });
    it('should add "like-button__btn--active" class when liked', () => {
      component.isLiked = true;
      fixture.detectChanges();
      const button = compiled.querySelector('.like-button__btn');
      expect(button?.classList.contains('like-button__btn--active')).toBe(true);
    });
    it('should NOT have "like-button__btn--active" class when not liked', () => {
      component.isLiked = false;
      fixture.detectChanges();
      const button = compiled.querySelector('.like-button__btn');
      expect(button?.classList.contains('like-button__btn--active')).toBe(false);
    });
    it('should display correct aria-label when not liked', () => {
      component.isLiked = false;
      fixture.detectChanges();
      const button = compiled.querySelector('.like-button__btn');
      expect(button?.getAttribute('aria-label')).toBe('Like post');
    });
    it('should display correct aria-label when liked', () => {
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
      expect(count?.textContent?.trim()).toBe('No Likes');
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
      component.postId = 456;
      component.isAuthenticated = false;
      fixture.detectChanges();
      const emitSpy = vi.spyOn(component.likeToggled, 'emit');
      const button = compiled.querySelector('.like-button__btn') as HTMLButtonElement;
      button.click();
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
});
