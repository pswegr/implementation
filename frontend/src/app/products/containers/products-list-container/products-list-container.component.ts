import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  inject
} from '@angular/core';
import {
  Subject,
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  merge,
  of,
  scan,
  shareReplay,
  startWith,
  switchMap
} from 'rxjs';
import { PagedResult } from '../../../core/models/paged-result';
import { Product } from '../../../core/models/product';
import { ProductsService } from '../../../core/services/products.service';
import {
  ProductsListViewModel,
  SortDirection,
  SortField
} from '../../components/products-list/products-list.models';
import { ProductsListComponent } from '../../components/products-list/products-list.component';

type ProductsAction =
  | { type: 'searchTermChanged'; searchTerm: string }
  | { type: 'pageSizeChanged'; pageSize: number }
  | { type: 'sortChanged'; field: SortField }
  | { type: 'previousPage' }
  | { type: 'nextPage' }
  | { type: 'refresh' };

interface ProductsQueryState {
  readonly searchTerm: string;
  readonly pageNumber: number;
  readonly pageSize: number;
  readonly sortBy: SortField;
  readonly sortDirection: SortDirection;
}

type ProductsRequestState =
  | { kind: 'loading'; queryState: ProductsQueryState }
  | {
      kind: 'loaded';
      queryState: ProductsQueryState;
      response: PagedResult<Product>;
    }
  | {
      kind: 'error';
      queryState: ProductsQueryState;
      error: HttpErrorResponse;
    };

@Component({
  selector: 'app-products-list-container',
  imports: [CommonModule, ProductsListComponent],
  templateUrl: './products-list-container.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductsListContainerComponent implements OnChanges {
  private readonly productsService = inject(ProductsService);
  private readonly actions$ = new Subject<ProductsAction>();
  private readonly searchTermChanges$ = new Subject<string>();

  @Input() refreshTrigger = 0;

  private readonly initialQueryState: ProductsQueryState = {
    searchTerm: '',
    pageNumber: 1,
    pageSize: 5,
    sortBy: 'name',
    sortDirection: 'asc'
  };

  readonly vm$ = merge(
    this.searchTermChanges$.pipe(
      map((searchTerm) => searchTerm.trim()),
      debounceTime(300),
      distinctUntilChanged(),
      map(
        (searchTerm): ProductsAction => ({
          type: 'searchTermChanged',
          searchTerm
        })
      )
    ),
    this.actions$
  ).pipe(
    startWith({ type: 'refresh' } satisfies ProductsAction),
    scan((state, action): ProductsQueryState => {
      switch (action.type) {
        case 'searchTermChanged':
          return {
            ...state,
            searchTerm: action.searchTerm.trim(),
            pageNumber: 1
          };
        case 'pageSizeChanged':
          return {
            ...state,
            pageSize: action.pageSize,
            pageNumber: 1
          };
        case 'sortChanged':
          if (state.sortBy === action.field) {
            return {
              ...state,
              sortDirection: state.sortDirection === 'asc' ? 'desc' : 'asc',
              pageNumber: 1
            };
          }

          return {
            ...state,
            sortBy: action.field,
            sortDirection: 'asc',
            pageNumber: 1
          };
        case 'previousPage':
          return {
            ...state,
            pageNumber: state.pageNumber - 1
          };
        case 'nextPage':
          return {
            ...state,
            pageNumber: state.pageNumber + 1
          };
        case 'refresh':
          return {
            ...state,
            pageNumber: 1
          };
      }
    }, this.initialQueryState),
    switchMap((queryState) =>
      this.productsService
        .getProducts({
          pageNumber: queryState.pageNumber,
          pageSize: queryState.pageSize,
          sortBy: queryState.sortBy,
          sortDirection: queryState.sortDirection,
          ...(queryState.searchTerm ? { searchTerm: queryState.searchTerm } : {})
        })
        .pipe(
          map(
            (response): ProductsRequestState => ({
              kind: 'loaded',
              queryState,
              response
            })
          ),
          startWith({
            kind: 'loading',
            queryState
          } satisfies ProductsRequestState),
          catchError((error: HttpErrorResponse) =>
            of({
              kind: 'error',
              queryState,
              error
            } satisfies ProductsRequestState)
          )
        )
    ),
    scan((viewModel, requestState): ProductsListViewModel => {
      switch (requestState.kind) {
        case 'loading':
          return {
            ...viewModel,
            pageNumber: requestState.queryState.pageNumber,
            pageSize: requestState.queryState.pageSize,
            sortBy: requestState.queryState.sortBy,
            sortDirection: requestState.queryState.sortDirection,
            searchTerm: requestState.queryState.searchTerm,
            loading: true,
            error: null
          };
        case 'loaded':
          return {
            items: requestState.response.items,
            totalCount: requestState.response.totalCount,
            pageNumber: requestState.response.pageNumber,
            pageSize: requestState.response.pageSize,
            totalPages: Math.max(1, requestState.response.totalPages),
            sortBy: requestState.queryState.sortBy,
            sortDirection: requestState.queryState.sortDirection,
            searchTerm: requestState.queryState.searchTerm,
            loading: false,
            error: null
          };
        case 'error':
          return {
            ...viewModel,
            pageNumber: requestState.queryState.pageNumber,
            pageSize: requestState.queryState.pageSize,
            sortBy: requestState.queryState.sortBy,
            sortDirection: requestState.queryState.sortDirection,
            searchTerm: requestState.queryState.searchTerm,
            loading: false,
            error: this.extractErrorMessage(requestState.error)
          };
      }
    }, this.createInitialViewModel()),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['refreshTrigger']?.firstChange) {
      return;
    }

    if (changes['refreshTrigger']) {
      this.actions$.next({ type: 'refresh' });
    }
  }

  changeSearchTerm(searchTerm: string): void {
    this.searchTermChanges$.next(searchTerm);
  }

  changePageSize(pageSize: number): void {
    this.actions$.next({
      type: 'pageSizeChanged',
      pageSize
    });
  }

  changeSort(field: SortField): void {
    this.actions$.next({
      type: 'sortChanged',
      field
    });
  }

  previousPage(pageNumber: number): void {
    if (pageNumber === 1) {
      return;
    }

    this.actions$.next({ type: 'previousPage' });
  }

  nextPage(pageNumber: number, totalPages: number): void {
    if (pageNumber >= totalPages) {
      return;
    }

    this.actions$.next({ type: 'nextPage' });
  }

  private extractErrorMessage(error: HttpErrorResponse): string {
    const validationErrors = error.error?.errors;

    if (validationErrors) {
      return Object.values(validationErrors).flat().join(' ');
    }

    if (error.status === 0) {
      return 'Unable to reach the API. Start ProductCatalog.Api and try again.';
    }

    return error.error?.title ?? 'Request failed. Please try again.';
  }

  private createInitialViewModel(): ProductsListViewModel {
    return {
      items: [],
      totalCount: 0,
      pageNumber: this.initialQueryState.pageNumber,
      pageSize: this.initialQueryState.pageSize,
      totalPages: 1,
      sortBy: this.initialQueryState.sortBy,
      sortDirection: this.initialQueryState.sortDirection,
      searchTerm: this.initialQueryState.searchTerm,
      loading: true,
      error: null
    };
  }
}
