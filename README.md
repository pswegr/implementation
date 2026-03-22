# Product Catalog Recruitment Exercise

project showing:

- ASP.NET Core Web API
- API versioning
- EF Core with SQL Server
- custom mediator implementation without external mediator packages
- CQRS with command/query handlers
- FluentValidation with pipeline behavior
- specification pattern for server-side paging, filtering, and sorting
- Angular frontend with Reactive Forms, signals, RxJS, and HttpClient
- unit and integration tests

## Structure

- `ProductCatalog.Domain` - core entity model
- `ProductCatalog.Application` - CQRS contracts, handlers, validators, specifications, mediator
- `ProductCatalog.Infrastructure` - EF Core context, repository, specification evaluator
- `ProductCatalog.Api` - controllers, middleware, Swagger, startup
- `ProductCatalog.Application.Tests` - handler + validator unit tests
- `ProductCatalog.Api.IntegrationTests` - API integration and middleware tests
- `frontend` - Angular client

## Development database

By default, `dotnet run --project ProductCatalog.Api` uses a local SQLite database file in development:

`Data Source=productcatalog.development.db`

The database is created and seeded automatically on startup.

## Optional SQL Server setup

If you want to run against SQL Server instead, use this connection:

`Server=localhost,1433;Database=ProductCatalogDb;User Id=sa;Password=Your_password123;TrustServerCertificate=True;Encrypt=False`

Example Docker command:

```bash
docker run \
  --name productcatalog-sql \
  -e ACCEPT_EULA=Y \
  -e MSSQL_SA_PASSWORD=Your_password123 \
  -p 1433:1433 \
  -d mcr.microsoft.com/mssql/server:2022-latest
```

Then override the provider and connection string before starting the API, for example:

```bash
DatabaseProvider=SqlServer \
ConnectionStrings__ProductCatalog="Server=localhost,1433;Database=ProductCatalogDb;User Id=sa;Password=Your_password123;TrustServerCertificate=True;Encrypt=False" \
dotnet run --project ProductCatalog.Api
```

## Run the API

```bash
dotnet run --project ProductCatalog.Api
```

Swagger:

- [http://localhost:5000/swagger](http://localhost:5000/swagger)

Versioned base path:

- `http://localhost:5000/api/v1/products`

## Run the Angular app

```bash
cd frontend
npm start
```
The frontend calls `http://localhost:5000/api/v1` directly, so run `ProductCatalog.Api` on that address while developing.

## Tests

Backend:

```bash
dotnet test ProductCatalog.sln
```

Frontend:

```bash
cd frontend
npm test -- --watch=false
npm run build
```
