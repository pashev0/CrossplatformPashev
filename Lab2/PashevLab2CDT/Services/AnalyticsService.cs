using PashevLab2CDT.Data;
using PashevLab2CDT.DTOs;
using PashevLab2CDT.Models;

namespace PashevLab2CDT.Services;

public interface IAnalyticsService
{
    IReadOnlyList<RobotRoutes> RobotsWithRoutes();
    IReadOnlyList<RouteDetails> RouteDetails();
    IReadOnlyList<MobileRobot> AvailableRobots();
    IReadOnlyList<NodeUsage> MostUsedNodes();
}

public sealed class AnalyticsService(IRobotRepository repository) : IAnalyticsService
{
    public IReadOnlyList<RobotRoutes> RobotsWithRoutes() =>
        repository.List<MobileRobot>().GroupJoin(repository.List<RobotRoute>(),
            robot => robot.Id, route => route.RobotId,
            (robot, routes) => new RobotRoutes(robot.Id, robot.Name, robot.Status,
                routes.Select(r => r.Id).ToArray())).ToList();

    public IReadOnlyList<RouteDetails> RouteDetails()
    {
        var nodes = repository.List<MapNode>();
        var details = from route in repository.List<RobotRoute>()
                      join robot in repository.List<MobileRobot>() on route.RobotId equals robot.Id
                      join start in nodes on route.StartNodeId equals start.Id
                      join end in nodes on route.EndNodeId equals end.Id
                      select new RouteDetails(route.Id, robot.Name, route.Status, start, end,
                          route.NodeIds, route.LengthMeters,
                          Math.Round(route.TravelSeconds(robot.SpeedMetersPerSecond), 2));
        return details.ToList();
    }

    public IReadOnlyList<MobileRobot> AvailableRobots()
    {
        var busy = repository.List<RobotRoute>()
            .Where(r => r.Status == RouteStatus.InProgress)
            .Select(r => r.RobotId).ToHashSet();

        return repository.List<MobileRobot>()
            .Where(robot => robot.CanAcceptRoute() && !busy.Contains(robot.Id)).ToList();
    }

    public IReadOnlyList<NodeUsage> MostUsedNodes()
    {
        var counts = repository.List<RobotRoute>().SelectMany(r => r.NodeIds)
            .GroupBy(id => id).ToDictionary(group => group.Key, group => group.Count());

        return repository.List<MapNode>().Where(n => counts.ContainsKey(n.Id))
            .Select(n => new NodeUsage(n.Id, n.X, n.Y, counts[n.Id]))
            .OrderByDescending(n => n.RouteCount).ThenBy(n => n.NodeId).ToList();
    }
}
