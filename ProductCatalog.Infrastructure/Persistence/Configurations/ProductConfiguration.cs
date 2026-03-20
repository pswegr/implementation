using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ProductCatalog.Domain.Entities;

namespace ProductCatalog.Infrastructure.Persistence.Configurations;

public sealed class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.ToTable("Products");

        builder.HasKey(product => product.Id);

        builder.Property(product => product.Code)
            .HasMaxLength(32)
            .IsRequired();

        builder.Property(product => product.Name)
            .HasMaxLength(128)
            .IsRequired();

        builder.Property(product => product.Price)
            .HasPrecision(18, 2)
            .IsRequired();

        builder.HasIndex(product => product.Code)
            .IsUnique();

        builder.HasIndex(product => product.Name);

        builder.HasData(
            new { Id = 1, Code = "PRD-001", Name = "Wireless Mouse", Price = 49.99m },
            new { Id = 2, Code = "PRD-002", Name = "Mechanical Keyboard", Price = 129.00m },
            new { Id = 3, Code = "PRD-003", Name = "27 Inch Monitor", Price = 289.50m },
            new { Id = 4, Code = "PRD-004", Name = "USB-C Hub", Price = 69.90m },
            new { Id = 5, Code = "PRD-005", Name = "Noise Cancelling Headphones", Price = 219.00m },
            new { Id = 6, Code = "PRD-006", Name = "Laptop Stand", Price = 39.90m },
            new { Id = 7, Code = "PRD-007", Name = "Portable SSD", Price = 149.99m },
            new { Id = 8, Code = "PRD-008", Name = "Webcam", Price = 89.00m },
            new { Id = 9, Code = "PRD-009", Name = "USB Switch", Price = 59.99m });
    }
}
