using Microsoft.EntityFrameworkCore;
using ProductCatalog.Domain.Entities;

namespace ProductCatalog.Infrastructure.Persistence;

public sealed class ProductCatalogDbContext : DbContext
{
    private const string SqliteProviderName = "Microsoft.EntityFrameworkCore.Sqlite";

    public ProductCatalogDbContext(DbContextOptions<ProductCatalogDbContext> options)
        : base(options)
    {
    }

    public DbSet<Product> Products => Set<Product>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ProductCatalogDbContext).Assembly);

        if (string.Equals(Database.ProviderName, SqliteProviderName, StringComparison.Ordinal))
        {
            // Keep decimal in the domain model, but persist as REAL in SQLite so sorting
            // does not hit EF Core's culture-sensitive decimal collation path.
            modelBuilder.Entity<Product>()
                .Property(product => product.Price)
                .HasConversion<double>()
                .HasColumnType("REAL");
        }
    }
}
