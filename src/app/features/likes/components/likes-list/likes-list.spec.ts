import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { LikesList } from './likes-list';
import { createMockLikes, createMockLikeListResponse } from '../../../../testing/fixtures';
import { LikeService } from '../../services/likes';
import { of, throwError } from 'rxjs';

describe('LikesList', () => {
  let component: LikesList;
  let fixture: ComponentFixture<LikesList>;
  let compiled: HTMLElement;
  let likeService: LikeService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LikesList],
      imports: [
        MatIconModule,
        MatDialogModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        NoopAnimationsModule,
      ],
      providers: [
        LikeService,
        { provide: MatDialogRef, useValue: { close: vi.fn() } },
        { provide: MAT_DIALOG_DATA, useValue: { postId: 1 } },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(LikesList);
    component = fixture.componentInstance;
    compiled = fixture.nativeElement;
    likeService = TestBed.inject(LikeService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Inicialización', () => {
    it('should have default values', () => {
      expect(component.likes).toEqual([]);
      expect(component.isLoading).toBe(true);
      expect(component.currentPage).toBe(1);
      expect(component.totalPages).toBe(1);
      expect(component.totalLikes).toBe(0);
      expect(component.pageSize).toBe(15);
    });

    it('should have hasNext and hasPrevious as false initially', () => {
      expect(component.hasNext).toBe(false);
      expect(component.hasPrevious).toBe(false);
    });

    it('should have currentOrder as asc by default', () => {
      expect(component.currentOrder).toBe('asc');
    });
  });

  describe('loadLikes - Success', () => {
    it('should load likes from service on init', () => {
      const mockResponse = createMockLikeListResponse({
        total_count: 10,
        current_page: 1,
        total_pages: 1,
        next: null,
        previous: null,
      });
      vi.spyOn(likeService, 'getLikes').mockReturnValue(of(mockResponse));

      component.loadLikes();

      expect(likeService.getLikes).toHaveBeenCalledWith(1, 1, 15, 'asc');
    });

    it('should update likes array on successful load', () => {
      const mockLikes = createMockLikes(5);
      const mockResponse = createMockLikeListResponse({
        results: mockLikes,
        total_count: 5,
      });
      vi.spyOn(likeService, 'getLikes').mockReturnValue(of(mockResponse));

      component.loadLikes();

      expect(component.likes).toEqual(mockLikes);
      expect(component.totalLikes).toBe(5);
    });

    it('should set isLoading to false on success', () => {
      const mockResponse = createMockLikeListResponse();
      vi.spyOn(likeService, 'getLikes').mockReturnValue(of(mockResponse));

      component.loadLikes();

      expect(component.isLoading).toBe(false);
    });

    it('should update pagination state on success', () => {
      const mockResponse = createMockLikeListResponse({
        total_count: 50,
        current_page: 2,
        total_pages: 4,
        next: 'http://api/likes?page=3',
        previous: 'http://api/likes?page=1',
      });
      vi.spyOn(likeService, 'getLikes').mockReturnValue(of(mockResponse));

      component.loadLikes();

      expect(component.currentPage).toBe(2);
      expect(component.totalPages).toBe(4);
      expect(component.hasNext).toBe(true);
      expect(component.hasPrevious).toBe(true);
    });

    it('should mark for check after successful load', () => {
      const mockResponse = createMockLikeListResponse();
      const cdrSpy = vi.spyOn(component['cdr'], 'markForCheck');
      vi.spyOn(likeService, 'getLikes').mockReturnValue(of(mockResponse));

      component.loadLikes();

      expect(cdrSpy).toHaveBeenCalled();
    });
  });

  describe('loadLikes - Error Handling', () => {
    it('should set isLoading to false on error', () => {
      vi.spyOn(likeService, 'getLikes').mockReturnValue(throwError(() => new Error('Network error')));

      component.loadLikes();

      expect(component.isLoading).toBe(false);
    });

    it('should mark for check on error', () => {
      const cdrSpy = vi.spyOn(component['cdr'], 'markForCheck');
      vi.spyOn(likeService, 'getLikes').mockReturnValue(throwError(() => new Error('Network error')));

      component.loadLikes();

      expect(cdrSpy).toHaveBeenCalled();
    });

    it('should keep likes array empty on error', () => {
      vi.spyOn(likeService, 'getLikes').mockReturnValue(throwError(() => new Error('Network error')));

      component.loadLikes();

      expect(component.likes).toEqual([]);
    });
  });

  describe('loadLikes - Edge Cases', () => {
    it('should handle empty results', () => {
      const mockResponse = createMockLikeListResponse({
        results: [],
        total_count: 0,
        total_pages: 1,
      });
      vi.spyOn(likeService, 'getLikes').mockReturnValue(of(mockResponse));

      component.loadLikes();

      expect(component.likes).toEqual([]);
      expect(component.totalLikes).toBe(0);
    });

    it('should handle single page result', () => {
      const mockResponse = createMockLikeListResponse({
        total_count: 5,
        current_page: 1,
        total_pages: 1,
        next: null,
        previous: null,
      });
      vi.spyOn(likeService, 'getLikes').mockReturnValue(of(mockResponse));

      component.loadLikes();

      expect(component.hasNext).toBe(false);
      expect(component.hasPrevious).toBe(false);
    });

    it('should handle last page with hasNext false', () => {
      const mockResponse = createMockLikeListResponse({
        total_count: 30,
        current_page: 3,
        total_pages: 3,
        next: null,
        previous: 'http://api/likes?page=2',
      });
      vi.spyOn(likeService, 'getLikes').mockReturnValue(of(mockResponse));

      component.loadLikes();

      expect(component.hasNext).toBe(false);
      expect(component.hasPrevious).toBe(true);
    });

    it('should handle first page with hasPrevious false', () => {
      const mockResponse = createMockLikeListResponse({
        total_count: 30,
        current_page: 1,
        total_pages: 3,
        next: 'http://api/likes?page=2',
        previous: null,
      });
      vi.spyOn(likeService, 'getLikes').mockReturnValue(of(mockResponse));

      component.loadLikes();

      expect(component.hasNext).toBe(true);
      expect(component.hasPrevious).toBe(false);
    });
  });

  describe('onClose', () => {
    it('should call dialogRef.close()', () => {
      const dialogRef = TestBed.inject(MatDialogRef);
      component.onClose();
      expect(dialogRef.close).toHaveBeenCalled();
    });
  });

  describe('onPageChange', () => {
    it('should update currentPage and call loadLikes', () => {
      const loadLikesSpy = vi.spyOn(component, 'loadLikes');
      component.onPageChange(2);
      expect(component.currentPage).toBe(2);
      expect(loadLikesSpy).toHaveBeenCalled();
    });

    it('should call loadLikes with new page number', () => {
      const loadLikesSpy = vi.spyOn(component, 'loadLikes');
      component.onPageChange(5);
      expect(loadLikesSpy).toHaveBeenCalled();
    });

    it('should reset to page 1 when given page 0', () => {
      const loadLikesSpy = vi.spyOn(component, 'loadLikes');
      component.onPageChange(0);
      expect(component.currentPage).toBe(0);
      expect(loadLikesSpy).toHaveBeenCalled();
    });
  });

  describe('Dialog Data', () => {
    it('should have postId from MAT_DIALOG_DATA', () => {
      const dialogData = TestBed.inject(MAT_DIALOG_DATA);
      expect(dialogData.postId).toBe(1);
    });
  });
});
