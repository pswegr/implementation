using FluentValidation.TestHelper;
using ProductCatalog.Application.Abstractions.Persistence;
using ProductCatalog.Application.Products.Commands.CreateProduct;
using ProductCatalog.Application.Specifications;
using ProductCatalog.Domain.Entities;

namespace ProductCatalog.Application.Tests.Products.Commands.CreateProduct;

public sealed class CreateProductCommandValidatorTests
{
    [Fact]
    public async Task ValidateAsync_ShouldFailWhenCodeAlreadyExists()
    {
        var validator = new CreateProductCommandValidator(new StubProductRepository(codeExists: true));
        var command = new CreateProductCommand("prd-001", "Wireless Mouse", 49.99m);

        var result = await validator.TestValidateAsync(command);

        result.ShouldHaveValidationErrorFor(x => x.Code)
            .WithErrorMessage("A product with the same code already exists.");
    }

    [Fact]
    public async Task ValidateAsync_ShouldPassForUniqueProduct()
    {
        var validator = new CreateProductCommandValidator(new StubProductRepository(codeExists: false));
        var command = new CreateProductCommand("prd-010", "USB Switch", 59.99m);

        var result = await validator.TestValidateAsync(command);

        result.ShouldNotHaveAnyValidationErrors();
    }

    private sealed class StubProductRepository : IProductRepository
    {
        private readonly bool _codeExists;

        public StubProductRepository(bool codeExists)
        {
            _codeExists = codeExists;
        }

        public Task<IReadOnlyCollection<Product>> ListAsync(
            ISpecification<Product> specification,
            CancellationToken cancellationToken = default)
        {
            return Task.FromResult<IReadOnlyCollection<Product>>(Array.Empty<Product>());
        }

        public Task<int> CountAsync(ISpecification<Product> specification, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(0);
        }

        public Task<bool> CodeExistsAsync(string code, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(_codeExists);
        }

        public Task AddAsync(Product product, CancellationToken cancellationToken = default)
        {
            return Task.CompletedTask;
        }
    }
}
