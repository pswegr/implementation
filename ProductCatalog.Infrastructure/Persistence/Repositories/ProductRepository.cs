using Microsoft.EntityFrameworkCore;
using ProductCatalog.Application.Abstractions.Persistence;
using ProductCatalog.Application.Specifications;
using ProductCatalog.Domain.Entities;
using ProductCatalog.Infrastructure.Persistence.Specifications;

namespace ProductCatalog.Infrastructure.Persistence.Repositories;

public sealed class ProductRepository : IProductRepository
{
    private readonly ProductCatalogDbContext _dbContext;

    public ProductRepository(ProductCatalogDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyCollection<Product>> ListAsync(
        ISpecification<Product> specification,
        CancellationToken cancellationToken = default)
    {
        return await ApplySpecification(specification)
            .AsNoTracking()
            .ToListAsync(cancellationToken);
    }

    public Task<int> CountAsync(ISpecification<Product> specification, CancellationToken cancellationToken = default)
    {
        return ApplySpecification(specification, ignorePaging: true)
            .CountAsync(cancellationToken);
    }

    public Task<bool> CodeExistsAsync(string code, CancellationToken cancellationToken = default)
    {
        return _dbContext.Products.AnyAsync(product => product.Code == code, cancellationToken);
    }

    public async Task AddAsync(Product product, CancellationToken cancellationToken = default)
    {
        await _dbContext.Products.AddAsync(product, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    private IQueryable<Product> ApplySpecification(ISpecification<Product> specification, bool ignorePaging = false)
    {
        return SpecificationEvaluator.GetQuery(_dbContext.Products.AsQueryable(), specification, ignorePaging);
    }
}
