using Microsoft.EntityFrameworkCore;
using PashevLab1CDT.Models;

namespace PashevLab1CDT.Data;

public sealed class RouteDbContext(DbContextOptions<RouteDbContext> options) : DbContext(options)
{
    public DbSet<RobotRoute> RobotRoutes => Set<RobotRoute>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<RobotRoute>().HasData(
            new RobotRoute { Id = 1, Name = "До склада", RobotName = "Robot-01",
                StartX = 0, StartY = 0, EndX = 5, EndY = 2, Speed = 1 },
            new RobotRoute { Id = 2, Name = "Возврат на базу", RobotName = "Robot-02",
                StartX = 6, StartY = 6, EndX = 0, EndY = 0, Speed = 1 });
    }
}
