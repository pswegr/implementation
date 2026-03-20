using ProductCatalog.Application.Abstractions.Persistence;
using ProductCatalog.Application.Products.Commands.CreateProduct;
using ProductCatalog.Application.Specifications;
using ProductCatalog.Domain.Entities;

namespace ProductCatalog.Application.Tests.Products.Commands.CreateProduct;

public sealed class CreateProductCommandHandlerTests
{
    [Fact]
    public async Task Handle_ShouldPersistProductAndReturnGeneratedId()
    {
        var repository = new InMemoryProductRepository();
        var handler = new CreateProductCommandHandler(repository);
        var command = new CreateProductCommand("prd-999", "Docking Station", 199.99m);

        var productId = await handler.Handle(command, CancellationToken.None);

        Assert.Equal(1, productId);
        Assert.Single(repository.Items);
        Assert.Equal("PRD-999", repository.Items[0].Code);
    }

    private sealed class InMemoryProductRepository : IProductRepository
    {
        private readonly List<Product> _items = [];

        public IReadOnlyList<Product> Items => _items;

        public Task<IReadOnlyCollection<Product>> ListAsync(
            ISpecification<Product> specification,
            CancellationToken cancellationToken = default)
        {
            return Task.FromResult<IReadOnlyCollection<Product>>(_items);
        }

        public Task<int> CountAsync(ISpecification<Product> specification, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(_items.Count);
        }

        public Task<bool> CodeExistsAsync(string code, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(_items.Any(product => product.Code == code));
        }

        public Task AddAsync(Product product, CancellationToken cancellationToken = default)
        {
            typeof(Product)
                .GetField($"<{nameof(Product.Id)}>k__BackingField", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
                .SetValue(product, _items.Count + 1);

            _items.Add(product);
            return Task.CompletedTask;
        }
    }
}
