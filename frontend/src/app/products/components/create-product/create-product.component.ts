import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';
import {
  CreateProductField,
  CreateProductFormViewModel
} from './create-product.models';

@Component({
  selector: 'app-create-product',
  imports: [CommonModule],
  templateUrl: './create-product.component.html',
  styleUrl: './create-product.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreateProductComponent {
  @Input({ required: true }) vm!: CreateProductFormViewModel;

  @Output() readonly fieldChanged = new EventEmitter<{
    field: CreateProductField;
    value: string;
  }>();
  @Output() readonly submitted = new EventEmitter<void>();

  updateField(field: CreateProductField, event: Event): void {
    this.fieldChanged.emit({
      field,
      value: (event.target as HTMLInputElement).value
    });
  }

  hasError(field: CreateProductField): boolean {
    return this.vm.errors[field] !== null;
  }

  submitForm(): void {
    this.submitted.emit();
  }
}
