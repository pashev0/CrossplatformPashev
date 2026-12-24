using Microsoft.EntityFrameworkCore;
using PashevLab1CDT.Data;

var builder = WebApplication.CreateBuilder(args);
var connectionString = builder.Configuration.GetConnectionString("Routes")
    ?? throw new InvalidOperationException("Не задана строка подключения Routes.");

builder.Services.AddDbContext<RouteDbContext>(options => options.UseSqlite(connectionString));
builder.Services.AddControllersWithViews();

var app = builder.Build();

// Для учебного локального проекта применяем миграции при запуске.
using (var scope = app.Services.CreateScope())
{
    await scope.ServiceProvider.GetRequiredService<RouteDbContext>().Database.MigrateAsync();
}

if (!app.Environment.IsDevelopment())
    app.UseExceptionHandler("/Home/Error");

app.UseStaticFiles();
app.UseRouting();
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=RobotRoutes}/{action=Index}/{id?}");

app.Run();
