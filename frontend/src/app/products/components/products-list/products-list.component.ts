import { CommonModule, CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';
import { Product } from '../../../core/models/product';
import {
  ProductsListViewModel,
  SortDirection,
  SortField
} from './products-list.models';
import {
  Grid, 
  GridRow, 
  GridCell, 
  GridCellWidget
} from '@angular/aria/grid';

@Component({
  selector: 'app-products-list',
  imports: [CommonModule, CurrencyPipe, Grid, GridRow, GridCell, GridCellWidget],
  templateUrl: './products-list.component.html',
  styleUrl: './products-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductsListComponent {
  @Input({ required: true }) vm!: ProductsListViewModel;

  @Output() readonly searchTermChanged = new EventEmitter<string>();
  @Output() readonly pageSizeChanged = new EventEmitter<number>();
  @Output() readonly sortChanged = new EventEmitter<SortField>();
  @Output() readonly previousPage = new EventEmitter<void>();
  @Output() readonly nextPage = new EventEmitter<void>();

  onSearchTermChanged(event: Event): void {
    this.searchTermChanged.emit((event.target as HTMLInputElement).value);
  }

  onPageSizeChanged(event: Event): void {
    this.pageSizeChanged.emit(Number((event.target as HTMLSelectElement).value));
  }

  requestSort(field: SortField): void {
    this.sortChanged.emit(field);
  }

  requestPreviousPage(): void {
    this.previousPage.emit();
  }

  requestNextPage(): void {
    this.nextPage.emit();
  }

  trackByProductId(_: number, product: Product): number {
    return product.id;
  }

  sortMarker(field: SortField, sortBy: SortField, sortDirection: SortDirection): string {
    if (sortBy !== field) {
      return '↕';
    }

    return sortDirection === 'asc' ? '↑' : '↓';
  }
}
