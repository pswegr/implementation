import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CreateProductContainerComponent } from './containers/create-product-container/create-product-container.component';
import { ProductsListContainerComponent } from './containers/products-list-container/products-list-container.component';

@Component({
  selector: 'app-products-page',
  imports: [ProductsListContainerComponent, CreateProductContainerComponent],
  templateUrl: './products-page.component.html',
  styleUrl: './products-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductsPageComponent {
  readonly refreshTrigger = signal(0);

  handleProductCreated(): void {
    this.refreshTrigger.update((value) => value + 1);
  }
}
