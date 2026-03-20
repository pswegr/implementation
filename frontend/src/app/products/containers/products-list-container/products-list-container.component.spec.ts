import { SimpleChange } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { PagedResult } from '../../../core/models/paged-result';
import { Product, ProductQuery } from '../../../core/models/product';
import { ProductsService } from '../../../core/services/products.service';
import { ProductsListViewModel } from '../../components/products-list/products-list.models';
import { ProductsListContainerComponent } from './products-list-container.component';

interface PendingProductsRequest {
  readonly query: ProductQuery;
  readonly response$: Subject<PagedResult<Product>>;
}

describe('ProductsListContainerComponent', () => {
  let component: ProductsListContainerComponent;
  let requests: PendingProductsRequest[];
  let getProducts: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.useFakeTimers();
    requests = [];
    getProducts = vi.fn((query: ProductQuery) => {
      const response$ = new Subject<PagedResult<Product>>();
      requests.push({ query, response$ });
      return response$.asObservable();
    });

    TestBed.configureTestingModule({
      providers: [{ provide: ProductsService, useValue: { getProducts } }]
    });

    component = TestBed.runInInjectionContext(() => new ProductsListContainerComponent());
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('loads the initial product page and maps the API response into the view model', () => {
    const viewModels = subscribeToViewModels(component);

    expect(getProducts).toHaveBeenCalledOnce();
    expect(requests[0]?.query).toEqual({
      pageNumber: 1,
      pageSize: 5,
      sortBy: 'name',
      sortDirection: 'asc'
    });
    expect(viewModels.at(-1)).toMatchObject({
      loading: true,
      pageNumber: 1,
      pageSize: 5,
      sortBy: 'name',
      sortDirection: 'asc',
      searchTerm: ''
    });

    resolveLatestRequest({
      items: [
        {
          id: 1,
          code: 'PRD-001',
          name: 'Laptop Stand',
          price: 39.99
        }
      ],
      totalCount: 1,
      totalPages: 0
    });

    expect(viewModels.at(-1)).toEqual({
      items: [
        {
          id: 1,
          code: 'PRD-001',
          name: 'Laptop Stand',
          price: 39.99
        }
      ],
      totalCount: 1,
      pageNumber: 1,
      pageSize: 5,
      totalPages: 1,
      sortBy: 'name',
      sortDirection: 'asc',
      searchTerm: '',
      loading: false,
      error: null
    });
  });

  it('debounces trimmed search terms and resets pagination when filters change', () => {
    subscribeToViewModels(component);
    resolveLatestRequest({
      items: [],
      totalPages: 3
    });

    component.nextPage(1, 3);

    expect(requests.at(-1)?.query.pageNumber).toBe(2);

    resolveLatestRequest({
      items: [],
      pageNumber: 2,
      totalPages: 3
    });

    component.changeSearchTerm('  monitor  ');

    expect(getProducts).toHaveBeenCalledTimes(2);

    vi.advanceTimersByTime(300);

    expect(getProducts).toHaveBeenCalledTimes(3);
    expect(requests.at(-1)?.query).toEqual({
      pageNumber: 1,
      pageSize: 5,
      searchTerm: 'monitor',
      sortBy: 'name',
      sortDirection: 'asc'
    });
  });

  it('guards invalid paging actions and toggles sort direction on repeated field selection', () => {
    subscribeToViewModels(component);
    resolveLatestRequest({
      items: [],
      totalPages: 2
    });

    component.previousPage(1);
    component.nextPage(2, 2);

    expect(getProducts).toHaveBeenCalledOnce();

    component.changeSort('price');

    expect(requests.at(-1)?.query).toEqual({
      pageNumber: 1,
      pageSize: 5,
      sortBy: 'price',
      sortDirection: 'asc'
    });

    resolveLatestRequest({
      items: [],
      totalPages: 2
    });

    component.changeSort('price');

    expect(requests.at(-1)?.query).toEqual({
      pageNumber: 1,
      pageSize: 5,
      sortBy: 'price',
      sortDirection: 'desc'
    });
  });

  it('refreshes the first page again when refreshTrigger changes after initialization', () => {
    subscribeToViewModels(component);
    resolveLatestRequest({
      items: [],
      totalPages: 4
    });

    component.nextPage(1, 4);
    resolveLatestRequest({
      items: [],
      pageNumber: 2,
      totalPages: 4
    });

    component.ngOnChanges({
      refreshTrigger: new SimpleChange(0, 1, false)
    });

    expect(requests.at(-1)?.query).toEqual({
      pageNumber: 1,
      pageSize: 5,
      sortBy: 'name',
      sortDirection: 'asc'
    });
  });

  function subscribeToViewModels(target: ProductsListContainerComponent): ProductsListViewModel[] {
    const viewModels: ProductsListViewModel[] = [];

    target.vm$.subscribe((viewModel) => {
      viewModels.push(viewModel);
    });

    return viewModels;
  }

  function resolveLatestRequest(response: Partial<PagedResult<Product>>): void {
    const latestRequest = requests.at(-1);

    if (!latestRequest) {
      throw new Error('Expected a pending products request.');
    }

    latestRequest.response$.next({
      items: [],
      pageNumber: latestRequest.query.pageNumber,
      pageSize: latestRequest.query.pageSize,
      totalCount: 0,
      totalPages: 1,
      ...response
    });
    latestRequest.response$.complete();
  }
});
