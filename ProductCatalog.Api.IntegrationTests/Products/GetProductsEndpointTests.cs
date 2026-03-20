using System.Collections.Generic;
using System.Globalization;
using System.Net;
using System.Net.Http;
using System.Net.Http.Json;
using System.Text.Json;
using System.Threading.Tasks;

namespace ProductCatalog.Api.IntegrationTests.Products;

public sealed class GetProductsEndpointTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _httpClient;

    public GetProductsEndpointTests(CustomWebApplicationFactory factory)
    {
        _httpClient = factory.CreateClient();
    }

    [Fact]
    public async Task GetProducts_ShouldReturnSeededProductsWithPagingFilteringAndSorting()
    {
        var response = await _httpClient.GetAsync("/api/v1/products?pageNumber=1&pageSize=2&searchTerm=USB&sortBy=code&sortDirection=desc");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var payload = await response.Content.ReadFromJsonAsync<PagedProductsResponse>(new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        });

        Assert.NotNull(payload);
        Assert.Equal(2, payload.TotalCount);
        Assert.Equal(1, payload.PageNumber);
        Assert.Equal(2, payload.PageSize);
        Assert.Collection(
            payload.Items,
            first => Assert.Equal("USB Switch", first.Name),
            second => Assert.Equal("USB-C Hub", second.Name));
    }

    [Fact]
    public async Task GetProducts_ShouldSortByPriceInSqliteUnderCommaDecimalCulture()
    {
        var originalCurrentCulture = CultureInfo.CurrentCulture;
        var originalCurrentUICulture = CultureInfo.CurrentUICulture;
        var originalDefaultThreadCurrentCulture = CultureInfo.DefaultThreadCurrentCulture;
        var originalDefaultThreadCurrentUICulture = CultureInfo.DefaultThreadCurrentUICulture;
        var polishCulture = CultureInfo.GetCultureInfo("pl-PL");

        CultureInfo.CurrentCulture = polishCulture;
        CultureInfo.CurrentUICulture = polishCulture;
        CultureInfo.DefaultThreadCurrentCulture = polishCulture;
        CultureInfo.DefaultThreadCurrentUICulture = polishCulture;

        try
        {
            var response = await _httpClient.GetAsync("/api/v1/products?pageNumber=1&pageSize=3&sortBy=price&sortDirection=asc");

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);

            var payload = await response.Content.ReadFromJsonAsync<PagedProductsResponse>(new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            Assert.NotNull(payload);
            Assert.Collection(
                payload.Items,
                first => Assert.Equal("Laptop Stand", first.Name),
                second => Assert.Equal("Wireless Mouse", second.Name),
                third => Assert.Equal("USB Switch", third.Name));
        }
        finally
        {
            CultureInfo.CurrentCulture = originalCurrentCulture;
            CultureInfo.CurrentUICulture = originalCurrentUICulture;
            CultureInfo.DefaultThreadCurrentCulture = originalDefaultThreadCurrentCulture;
            CultureInfo.DefaultThreadCurrentUICulture = originalDefaultThreadCurrentUICulture;
        }
    }

    private sealed record PagedProductsResponse(
        IReadOnlyCollection<ProductResponse> Items,
        int PageNumber,
        int PageSize,
        int TotalCount);

    private sealed record ProductResponse(
        int Id,
        string Code,
        string Name,
        decimal Price);
}
