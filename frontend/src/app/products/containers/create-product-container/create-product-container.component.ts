import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
  computed,
  inject,
  signal
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ProductsService } from '../../../core/services/products.service';
import {
  CreateProductField,
  CreateProductFormErrors,
  CreateProductFormValue,
  CreateProductFormViewModel
} from '../../components/create-product/create-product.models';
import { CreateProductComponent } from '../../components/create-product/create-product.component';

interface CreateProductFormState extends CreateProductFormViewModel {
  readonly touched: Record<CreateProductField, boolean>;
}

@Component({
  selector: 'app-create-product-container',
  imports: [CreateProductComponent],
  templateUrl: './create-product-container.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreateProductContainerComponent {
  private readonly codePattern = /^[A-Za-z0-9-]+$/;
  private readonly maxPrice = 1_000_000;
  private readonly productsService = inject(ProductsService);
  private readonly state = signal<CreateProductFormState>(this.createInitialState());

  @Output() readonly productCreated = new EventEmitter<void>();

  readonly vm = computed<CreateProductFormViewModel>(() => {
    const { value, errors, submitting, formError } = this.state();

    return {
      value,
      errors,
      submitting,
      formError
    };
  });

  updateField(change: { field: CreateProductField; value: string }): void {
    this.state.update((state) => {
      const value = {
        ...state.value,
        [change.field]: change.value
      };
      const touched = {
        ...state.touched,
        [change.field]: true
      };

      return {
        ...state,
        value,
        touched,
        errors: this.validate(value, touched),
        formError: null
      };
    });
  }

  async submitProduct(): Promise<void> {
    const currentState = this.state();

    if (currentState.submitting) {
      return;
    }

    const touched = this.createTouchedState(true);
    const errors = this.validate(currentState.value, touched);

    if (this.hasErrors(errors)) {
      this.state.set({
        ...currentState,
        touched,
        errors,
        formError: null
      });
      return;
    }

    this.state.set({
      ...currentState,
      touched,
      errors,
      submitting: true,
      formError: null
    });

    try {
      const { code, name, price } = this.state().value;

      await firstValueFrom(
        this.productsService.createProduct({
          code: code.trim(),
          name: name.trim(),
          price: Number(price)
        })
      );

      this.state.set(this.createInitialState());
      this.productCreated.emit();
    } catch (error) {
      this.state.update((state) => ({
        ...state,
        submitting: false,
        formError: this.extractErrorMessage(error as HttpErrorResponse)
      }));
    }
  }

  private validate(
    value: CreateProductFormValue,
    touched: Record<CreateProductField, boolean>
  ): CreateProductFormErrors {
    return {
      code: touched.code ? this.validateCode(value.code) : null,
      name: touched.name ? this.validateName(value.name) : null,
      price: touched.price ? this.validatePrice(value.price) : null
    };
  }

  private validateCode(code: string): string | null {
    const trimmedCode = code.trim();

    if (!trimmedCode || trimmedCode.length > 32) {
      return 'Code is required and must stay under 32 characters.';
    }

    if (!this.codePattern.test(trimmedCode)) {
      return 'Code may only contain letters, numbers, and dashes.';
    }

    return null;
  }

  private validateName(name: string): string | null {
    const trimmedName = name.trim();

    if (!trimmedName || trimmedName.length > 128) {
      return 'Name is required and must stay under 128 characters.';
    }

    return null;
  }

  private validatePrice(price: string): string | null {
    const numericPrice = Number(price);

    if (!price.trim() || Number.isNaN(numericPrice) || numericPrice < 0.01) {
      return 'Price must be greater than zero.';
    }

    if (numericPrice > this.maxPrice) {
      return `Price must be less than or equal to ${this.maxPrice}.`;
    }

    return null;
  }

  private hasErrors(errors: CreateProductFormErrors): boolean {
    return Object.values(errors).some((error) => error !== null);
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

  private createInitialState(): CreateProductFormState {
    return {
      value: {
        code: '',
        name: '',
        price: '0'
      },
      touched: this.createTouchedState(false),
      errors: {
        code: null,
        name: null,
        price: null
      },
      submitting: false,
      formError: null
    };
  }

  private createTouchedState(value: boolean): Record<CreateProductField, boolean> {
    return {
      code: value,
      name: value,
      price: value
    };
  }
}
