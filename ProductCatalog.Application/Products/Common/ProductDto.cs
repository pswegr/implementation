namespace ProductCatalog.Application.Products.Common;

public sealed record ProductDto(
    int Id,
    string Code,
    string Name,
    decimal Price);
