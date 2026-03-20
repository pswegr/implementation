using ProductCatalog.Application.Abstractions.Messaging;
using ProductCatalog.Application.Abstractions.Persistence;
using ProductCatalog.Application.Common.Models;
using ProductCatalog.Application.Products.Common;

namespace ProductCatalog.Application.Products.Queries.GetProducts;

public sealed class GetProductsQueryHandler : IQueryHandler<GetProductsQuery, PagedResult<ProductDto>>
{
    private readonly IProductRepository _productRepository;

    public GetProductsQueryHandler(IProductRepository productRepository)
    {
        _productRepository = productRepository;
    }

    public async Task<PagedResult<ProductDto>> Handle(GetProductsQuery request, CancellationToken cancellationToken)
    {
        var specification = new ProductsByFilterSpecification(request);
        var products = await _productRepository.ListAsync(specification, cancellationToken);
        var totalCount = await _productRepository.CountAsync(specification, cancellationToken);

        var items = products
            .Select(product => new ProductDto(product.Id, product.Code, product.Name, product.Price))
            .ToArray();

        return new PagedResult<ProductDto>(items, request.PageNumber, request.PageSize, totalCount);
    }
}
