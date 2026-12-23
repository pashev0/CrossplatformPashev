using Microsoft.EntityFrameworkCore;
using PashevLab2CDT.Models;

namespace PashevLab2CDT.Data;

public sealed class RobotDbContext(DbContextOptions<RobotDbContext> options) : DbContext(options)
{
    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.Entity<MapNode>().HasIndex(n => new { n.X, n.Y }).IsUnique();

        var routes = builder.Entity<RobotRoute>();
        routes.HasOne<MobileRobot>().WithMany().HasForeignKey(r => r.RobotId).OnDelete(DeleteBehavior.Restrict);
        routes.HasOne<MapNode>().WithMany().HasForeignKey(r => r.StartNodeId).OnDelete(DeleteBehavior.Restrict);
        routes.HasOne<MapNode>().WithMany().HasForeignKey(r => r.EndNodeId).OnDelete(DeleteBehavior.Restrict);
    }

    public void Initialize()
    {
        if (!Database.EnsureCreated())
            return;

        using var transaction = Database.BeginTransaction();
        HashSet<(int, int)> obstacles = [(3, 1), (3, 2), (3, 3), (1, 4), (2, 4)];
        var nodes = new List<MapNode>();
        for (var y = 0; y < 7; y++)
        {
            for (var x = 0; x < 7; x++)
                nodes.Add(new MapNode(x, y, obstacles.Contains((x, y))));
        }

        var robot = new MobileRobot("Robot-01", 0, 0, 1.2);
        AddRange(nodes);
        AddRange(robot, new MobileRobot("Robot-02", 6, 6, 0.8));
        SaveChanges();

        var firstRow = nodes.Where(n => n.Y == 0).Select(n => n.Id).ToArray();
        Add(new RobotRoute(robot.Id, firstRow));
        SaveChanges();
        transaction.Commit();
    }
}
