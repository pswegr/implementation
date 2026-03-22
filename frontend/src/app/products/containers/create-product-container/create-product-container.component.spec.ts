import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ProductsService } from '../../../core/services/products.service';
import { CreateProductContainerComponent } from './create-product-container.component';

describe('CreateProductContainerComponent', () => {
  let component: CreateProductContainerComponent;
  let productsService: {
    createProduct: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    productsService = {
      createProduct: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [{ provide: ProductsService, useValue: productsService }]
    });

    component = TestBed.runInInjectionContext(() => new CreateProductContainerComponent());
  });

  it('marks all fields as invalid and skips submission when the form is incomplete', async () => {
    await component.submitProduct();

    expect(productsService.createProduct).not.toHaveBeenCalled();
    expect(component.vm().errors).toEqual({
      code: 'Code is required and must stay under 32 characters.',
      name: 'Name is required and must stay under 128 characters.',
      price: 'Price must be greater than zero.'
    });
    expect(component.vm().formError).toBeNull();
  });

  it('updates field state and validates touched inputs immediately', () => {
    component.updateField({
      field: 'price',
      value: '0'
    });

    expect(component.vm().value.price).toBe('0');
    expect(component.vm().errors.price).toBe('Price must be greater than zero.');
  });

  it('rejects codes with characters the API does not allow', () => {
    component.updateField({
      field: 'code',
      value: 'PRD 001'
    });

    expect(component.vm().errors.code).toBe('Code may only contain letters, numbers, and dashes.');
  });

  it('rejects prices above the API limit before submitting', () => {
    component.updateField({
      field: 'price',
      value: '1000000.01'
    });

    expect(component.vm().errors.price).toBe('Price must be less than or equal to 1000000.');
  });

  it('submits trimmed values, resets the form, and emits productCreated after success', async () => {
    productsService.createProduct.mockReturnValue(of({ id: 7 }));

    component.updateField({ field: 'code', value: '  PRD-007  ' });
    component.updateField({ field: 'name', value: '  Wireless Mouse  ' });
    component.updateField({ field: 'price', value: '49.95' });

    const emitSpy = vi.spyOn(component.productCreated, 'emit');

    await component.submitProduct();

    expect(productsService.createProduct).toHaveBeenCalledWith({
      code: 'PRD-007',
      name: 'Wireless Mouse',
      price: 49.95
    });
    expect(emitSpy).toHaveBeenCalledOnce();
    expect(component.vm()).toEqual({
      value: {
        code: '',
        name: '',
        price: '0'
      },
      errors: {
        code: null,
        name: null,
        price: null
      },
      submitting: false,
      formError: null
    });
  });

  it('surfaces API validation errors and keeps the form editable after a failed submit', async () => {
    productsService.createProduct.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: {
              errors: {
                code: ['Code already exists.'],
                name: ['Name is too long.']
              }
            }
          })
      )
    );

    component.updateField({ field: 'code', value: 'PRD-001' });
    component.updateField({ field: 'name', value: 'Conflicting Product' });
    component.updateField({ field: 'price', value: '99.99' });

    await component.submitProduct();

    expect(component.vm().submitting).toBe(false);
    expect(component.vm().formError).toBe('Code already exists. Name is too long.');
    expect(component.vm().value).toEqual({
      code: 'PRD-001',
      name: 'Conflicting Product',
      price: '99.99'
    });
  });
});
