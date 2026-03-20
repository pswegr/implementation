import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PagedResult } from '../models/paged-result';
import { CreateProductRequest, Product, ProductQuery } from '../models/product';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly productsUrlSegment = '/products';
  private readonly http = inject(HttpClient);

  getProducts(query: ProductQuery): Observable<PagedResult<Product>> {
    let params = new HttpParams()
      .set('pageNumber', query.pageNumber)
      .set('pageSize', query.pageSize)
      .set('sortBy', query.sortBy)
      .set('sortDirection', query.sortDirection);

    if (query.searchTerm) {
      params = params.set('searchTerm', query.searchTerm);
    }

    return this.http.get<PagedResult<Product>>(`${environment.apiBaseUrl}${this.productsUrlSegment}`, { params });
  }

  createProduct(request: CreateProductRequest): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(`${environment.apiBaseUrl}${this.productsUrlSegment}`, request);
  }
}
