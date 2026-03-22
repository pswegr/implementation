using System.Net;
using System.Net.Http;
using System.Net.Http.Json;

namespace ProductCatalog.Api.IntegrationTests.Products;

public sealed class CreateProductEndpointTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _httpClient;

    public CreateProductEndpointTests(CustomWebApplicationFactory factory)
    {
        _httpClient = factory.CreateClient();
    }

    [Fact]
    public async Task CreateProduct_ShouldReturnCreatedWithDemonstrationLocationHeader()
    {
        var code = CreateUniqueCode();

        var response = await _httpClient.PostAsJsonAsync("/api/v1/products", new
        {
            code,
            name = "Desk Lamp",
            price = 79.99m
        });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        var payload = await response.Content.ReadFromJsonAsync<CreateProductResponse>();

        Assert.NotNull(payload);
        Assert.True(payload.Id > 0);
        Assert.NotNull(response.Headers.Location);
        Assert.EndsWith($"/api/v1/products/{payload.Id}", response.Headers.Location!.ToString(), StringComparison.Ordinal);
    }

    private sealed record CreateProductResponse(int Id);

    private static string CreateUniqueCode()
    {
        var suffix = Guid.NewGuid().ToString("N")[..8].ToUpperInvariant();
        return $"PRD-{suffix}";
    }
}
