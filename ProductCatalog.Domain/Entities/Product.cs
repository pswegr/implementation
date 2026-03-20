using System;

namespace ProductCatalog.Domain.Entities;

public sealed class Product
{
    private Product()
    {
    }

    public Product(string code, string name, decimal price)
    {
        Update(code, name, price);
    }

    public int Id { get; private set; }

    public string Code { get; private set; } = string.Empty;

    public string Name { get; private set; } = string.Empty;

    public decimal Price { get; private set; }

    public void Update(string code, string name, decimal price)
    {
        Code = NormalizeCode(code);
        Name = NormalizeName(name);
        Price = NormalizePrice(price);
    }

    private static string NormalizeCode(string value) => value.Trim().ToUpperInvariant();

    private static string NormalizeName(string value) => value.Trim();

    private static decimal NormalizePrice(decimal value) => decimal.Round(value, 2, MidpointRounding.AwayFromZero);
}
