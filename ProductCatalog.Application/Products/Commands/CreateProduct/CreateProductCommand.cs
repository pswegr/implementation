using ProductCatalog.Application.Abstractions.Messaging;

namespace ProductCatalog.Application.Products.Commands.CreateProduct;

public sealed record CreateProductCommand(
    string Code,
    string Name,
    decimal Price) : ICommand<int>;
