export type CreateProductField = 'code' | 'name' | 'price';

export interface CreateProductFormValue {
  readonly code: string;
  readonly name: string;
  readonly price: string;
}

export interface CreateProductFormErrors {
  readonly code: string | null;
  readonly name: string | null;
  readonly price: string | null;
}

export interface CreateProductFormViewModel {
  readonly value: CreateProductFormValue;
  readonly errors: CreateProductFormErrors;
  readonly submitting: boolean;
  readonly formError: string | null;
}
