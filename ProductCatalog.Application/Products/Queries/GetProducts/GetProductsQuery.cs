using ProductCatalog.Application.Abstractions.Messaging;
using ProductCatalog.Application.Common.Models;
using ProductCatalog.Application.Products.Common;

namespace ProductCatalog.Application.Products.Queries.GetProducts;

public sealed record GetProductsQuery(
    int PageNumber = 1,
    int PageSize = 10,
    string? SearchTerm = null,
    string SortBy = "name",
    string SortDirection = "asc") : IQuery<PagedResult<ProductDto>>;
