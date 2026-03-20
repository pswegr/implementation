using Asp.Versioning;
using Microsoft.AspNetCore.Mvc;
using ProductCatalog.Application.Abstractions.Messaging;
using ProductCatalog.Application.Products.Commands.CreateProduct;
using ProductCatalog.Application.Products.Queries.GetProducts;

namespace ProductCatalog.Api.Controllers;

[ApiController]
[ApiVersion(1.0)]
[Route("api/v{version:apiVersion}/[controller]")]
public sealed class ProductsController : ControllerBase
{
    private readonly IMediator _mediator;

    public ProductsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<IActionResult> GetProducts([FromQuery] GetProductsQuery query, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(query, cancellationToken);
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> CreateProduct([FromBody] CreateProductCommand command, CancellationToken cancellationToken)
    {
        var productId = await _mediator.Send(command, cancellationToken);
        var version = HttpContext.GetRequestedApiVersion()?.MajorVersion is int majorVersion
            ? majorVersion.ToString()
            : "1";
        return Created($"/api/v{version}/products/{productId}", new { id = productId });
    }
}
