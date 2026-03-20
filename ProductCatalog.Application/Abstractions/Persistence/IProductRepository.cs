using ProductCatalog.Application.Specifications;
using ProductCatalog.Domain.Entities;

namespace ProductCatalog.Application.Abstractions.Persistence;

public interface IProductRepository
{
    Task<IReadOnlyCollection<Product>> ListAsync(ISpecification<Product> specification, CancellationToken cancellationToken = default);

    Task<int> CountAsync(ISpecification<Product> specification, CancellationToken cancellationToken = default);

    Task<bool> CodeExistsAsync(string code, CancellationToken cancellationToken = default);

    Task AddAsync(Product product, CancellationToken cancellationToken = default);
}
