import { Product, ProductQuery } from '../../../core/models/product';

export type SortField = ProductQuery['sortBy'];
export type SortDirection = ProductQuery['sortDirection'];

export interface ProductsListViewModel {
  readonly items: ReadonlyArray<Product>;
  readonly totalCount: number;
  readonly pageNumber: number;
  readonly pageSize: number;
  readonly totalPages: number;
  readonly sortBy: SortField;
  readonly sortDirection: SortDirection;
  readonly searchTerm: string;
  readonly loading: boolean;
  readonly error: string | null;
}
