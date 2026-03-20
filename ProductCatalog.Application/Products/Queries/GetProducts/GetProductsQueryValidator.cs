using FluentValidation;

namespace ProductCatalog.Application.Products.Queries.GetProducts;

public sealed class GetProductsQueryValidator : AbstractValidator<GetProductsQuery>
{
    private static readonly string[] AllowedSortFields = ["code", "name", "price"];
    private static readonly string[] AllowedSortDirections = ["asc", "desc"];

    public GetProductsQueryValidator()
    {
        RuleFor(query => query.PageNumber)
            .GreaterThan(0);

        RuleFor(query => query.PageSize)
            .InclusiveBetween(1, 100);

        RuleFor(query => query.SortBy)
            .NotEmpty()
            .Must(sortBy =>
                !string.IsNullOrWhiteSpace(sortBy) &&
                AllowedSortFields.Contains(sortBy.Trim().ToLowerInvariant()))
            .WithMessage("SortBy must be one of: code, name, price.");

        RuleFor(query => query.SortDirection)
            .NotEmpty()
            .Must(sortDirection =>
                !string.IsNullOrWhiteSpace(sortDirection) &&
                AllowedSortDirections.Contains(sortDirection.Trim().ToLowerInvariant()))
            .WithMessage("SortDirection must be one of: asc, desc.");
    }
}
