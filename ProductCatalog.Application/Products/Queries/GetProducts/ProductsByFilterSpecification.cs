using ProductCatalog.Application.Specifications;
using ProductCatalog.Domain.Entities;

namespace ProductCatalog.Application.Products.Queries.GetProducts;

public sealed class ProductsByFilterSpecification : Specification<Product>
{
    public ProductsByFilterSpecification(GetProductsQuery query)
    {
        var searchTerm = query.SearchTerm?.Trim();

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            AddCriteria(product =>
                product.Code.Contains(searchTerm) ||
                product.Name.Contains(searchTerm));
        }

        ApplySorting(query.SortBy, query.SortDirection);
        ApplyPaging((query.PageNumber - 1) * query.PageSize, query.PageSize);
    }

    private void ApplySorting(string sortBy, string sortDirection)
    {
        var normalizedSortBy = sortBy.Trim().ToLowerInvariant();
        var descending = string.Equals(sortDirection.Trim(), "desc", StringComparison.OrdinalIgnoreCase);

        switch (normalizedSortBy)
        {
            case "code":
                if (descending)
                {
                    AddOrderByDescending(product => product.Code);
                }
                else
                {
                    AddOrderBy(product => product.Code);
                }

                break;
            case "price":
                if (descending)
                {
                    AddOrderByDescending(product => product.Price);
                }
                else
                {
                    AddOrderBy(product => product.Price);
                }

                break;
            default:
                if (descending)
                {
                    AddOrderByDescending(product => product.Name);
                }
                else
                {
                    AddOrderBy(product => product.Name);
                }

                break;
        }
    }
}
