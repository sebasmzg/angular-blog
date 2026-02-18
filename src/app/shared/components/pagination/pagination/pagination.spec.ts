import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { Pagination } from './pagination';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
describe('Pagination', () => {
  let component: Pagination;
  let fixture: ComponentFixture<Pagination>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Pagination],
      imports: [
        CommonModule,
        MatIconModule,
        MatButtonModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Pagination);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate pageNumbers correctly', () => {
    component.currentPage = 5;
    component.totalPages = 10;
    const pages = component.pageNumbers;
    expect(pages).toEqual([3, 4, 5, 6, 7]);
  });

  it('should emit pageChange event', () => {
    let emittedPage: number | undefined;
    component.pageChange.subscribe((page) => {
      emittedPage = page;
    });

    component.onPageChange(3);

    expect(emittedPage).toBe(3);
  });

  it('should calculate startItem correctly', () => {
    component.currentPage = 2;
    component.pageSize = 10;
    expect(component.startItem).toBe(11);
  });

  it('should calculate endItem correctly', () => {
    component.currentPage = 2;
    component.pageSize = 10;
    component.totalItems = 25;
    expect(component.endItem).toBe(20);
  });

  it('should handle last page endItem correctly', () => {
    component.currentPage = 3;
    component.pageSize = 10;
    component.totalItems = 25;
    expect(component.endItem).toBe(25);
  });
});
