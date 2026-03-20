import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let service: ProductsService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProductsService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(ProductsService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('sends listing requests with pagination, sorting, and search params', () => {
    service
      .getProducts({
        pageNumber: 2,
        pageSize: 10,
        searchTerm: 'keyboard',
        sortBy: 'price',
        sortDirection: 'desc'
      })
      .subscribe();

    const request = httpController.expectOne(
      (req) => req.url === `${environment.apiBaseUrl}/products` && req.method === 'GET'
    );

    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('pageNumber')).toBe('2');
    expect(request.request.params.get('pageSize')).toBe('10');
    expect(request.request.params.get('searchTerm')).toBe('keyboard');
    expect(request.request.params.get('sortBy')).toBe('price');
    expect(request.request.params.get('sortDirection')).toBe('desc');

    request.flush({
      items: [],
      pageNumber: 2,
      pageSize: 10,
      totalCount: 0,
      totalPages: 1
    });
  });

  it('omits the search term when no filter is provided', () => {
    service
      .getProducts({
        pageNumber: 1,
        pageSize: 5,
        sortBy: 'name',
        sortDirection: 'asc'
      })
      .subscribe();

    const request = httpController.expectOne(
      (req) => req.url === `${environment.apiBaseUrl}/products` && req.method === 'GET'
    );

    expect(request.request.params.has('searchTerm')).toBe(false);

    request.flush({
      items: [],
      pageNumber: 1,
      pageSize: 5,
      totalCount: 0,
      totalPages: 1
    });
  });

  it('posts product creation requests to the API', () => {
    const payload = {
      code: 'PRD-001',
      name: 'Mechanical Keyboard',
      price: 149.99
    };

    service.createProduct(payload).subscribe();

    const request = httpController.expectOne(
      (req) => req.url === `${environment.apiBaseUrl}/products` && req.method === 'POST'
    );
    expect(request.request.body).toEqual(payload);

    request.flush({ id: 42 });
  });
});
