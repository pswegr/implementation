using FluentValidation;
using ProductCatalog.Application.Abstractions.Persistence;

namespace ProductCatalog.Application.Products.Commands.CreateProduct;

public sealed class CreateProductCommandValidator : AbstractValidator<CreateProductCommand>
{
    public CreateProductCommandValidator(IProductRepository productRepository)
    {
        RuleFor(command => command.Code)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .MaximumLength(32)
            .Matches("^[A-Za-z0-9-]+$")
            .WithMessage("Code may only contain letters, numbers, and dashes.")
            .MustAsync(async (code, cancellationToken) =>
                !await productRepository.CodeExistsAsync(code.Trim().ToUpperInvariant(), cancellationToken))
            .WithMessage("A product with the same code already exists.");

        RuleFor(command => command.Name)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .MaximumLength(128);

        RuleFor(command => command.Price)
            .GreaterThan(0)
            .LessThanOrEqualTo(1_000_000m);
    }
}
