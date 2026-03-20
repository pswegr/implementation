export interface Product {
  id: number;
  code: string;
  name: string;
  price: number;
}

export interface CreateProductRequest {
  code: string;
  name: string;
  price: number;
}

export interface ProductQuery {
  pageNumber: number;
  pageSize: number;
  searchTerm?: string;
  sortBy: 'code' | 'name' | 'price';
  sortDirection: 'asc' | 'desc';
}
