using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using PashevLab2CDT.Data;
using PashevLab2CDT.Services;

var builder = WebApplication.CreateBuilder(args);
var connection = builder.Configuration.GetConnectionString("Robots")
    ?? throw new InvalidOperationException("Не задана строка подключения Robots.");

builder.Services.AddDbContext<RobotDbContext>(options => options.UseSqlite(connection));
builder.Services.AddScoped<IRobotRepository, RobotRepository>();
builder.Services.AddScoped<IRobotService, RobotService>();
builder.Services.AddScoped<IMapNodeService, MapNodeService>();
builder.Services.AddScoped<IRouteService, RouteService>();
builder.Services.AddScoped<IAnalyticsService, AnalyticsService>();
builder.Services.AddSingleton<IPathFinder, AStarPathFinder>();

builder.Services.AddControllers().AddJsonOptions(options =>
    options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddProblemDetails();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHealthChecks();

var app = builder.Build();
using (var scope = app.Services.CreateScope())
{
    scope.ServiceProvider.GetRequiredService<RobotDbContext>().Initialize();
}

app.UseExceptionHandler();
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
    app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();
}

app.MapHealthChecks("/health");
app.MapControllers();
app.Run();
