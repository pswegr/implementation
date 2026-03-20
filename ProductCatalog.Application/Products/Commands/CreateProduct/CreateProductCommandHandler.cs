using ProductCatalog.Application.Abstractions.Messaging;
using ProductCatalog.Application.Abstractions.Persistence;
using ProductCatalog.Domain.Entities;

namespace ProductCatalog.Application.Products.Commands.CreateProduct;

public sealed class CreateProductCommandHandler : ICommandHandler<CreateProductCommand, int>
{
    private readonly IProductRepository _productRepository;

    public CreateProductCommandHandler(IProductRepository productRepository)
    {
        _productRepository = productRepository;
    }

    public async Task<int> Handle(CreateProductCommand request, CancellationToken cancellationToken)
    {
        var product = new Product(request.Code, request.Name, request.Price);

        await _productRepository.AddAsync(product, cancellationToken);

        return product.Id;
    }
}
