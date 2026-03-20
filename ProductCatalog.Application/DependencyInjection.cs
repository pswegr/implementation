using System.Reflection;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using ProductCatalog.Application.Abstractions.Messaging;
using ProductCatalog.Application.Behaviors;

namespace ProductCatalog.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        var assembly = Assembly.GetExecutingAssembly();

        services.AddScoped<IMediator, Mediator>();
        services.AddScoped(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));

        RegisterClosedGenerics(services, assembly, typeof(IRequestHandler<,>));
        RegisterClosedGenerics(services, assembly, typeof(IValidator<>));

        return services;
    }

    private static void RegisterClosedGenerics(IServiceCollection services, Assembly assembly, Type openGenericType)
    {
        var implementations = assembly
            .GetTypes()
            .Where(type => type is { IsAbstract: false, IsInterface: false })
            .Select(type => new
            {
                Implementation = type,
                Services = type.GetInterfaces()
                    .Where(service => service.IsGenericType && service.GetGenericTypeDefinition() == openGenericType)
                    .ToArray()
            })
            .Where(item => item.Services.Length != 0);

        foreach (var implementation in implementations)
        {
            foreach (var service in implementation.Services)
            {
                services.AddScoped(service, implementation.Implementation);
            }
        }
    }
}
