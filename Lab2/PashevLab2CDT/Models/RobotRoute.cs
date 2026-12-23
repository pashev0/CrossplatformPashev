namespace PashevLab2CDT.Models;

public sealed class RobotRoute : IEntity
{
    public int Id { get; private set; }
    public int RobotId { get; private set; }
    public int StartNodeId { get; private set; }
    public int EndNodeId { get; private set; }
    public int[] NodeIds { get; private set; } = [];
    public RouteStatus Status { get; private set; } = RouteStatus.Planned;
    public DateTimeOffset CreatedAt { get; private set; } = DateTimeOffset.UtcNow;

    private RobotRoute() { }

    public RobotRoute(int robotId, IReadOnlyList<int> path) => Replan(robotId, path);

    public void Replan(int robotId, IReadOnlyList<int> path)
    {
        if (Status != RouteStatus.Planned || path.Count < 2)
            throw new InvalidOperationException("Нельзя задать путь.");
        RobotId = robotId;
        NodeIds = path.ToArray();
        StartNodeId = NodeIds[0];
        EndNodeId = NodeIds[^1];
    }

    // Соседние клетки разделяет один метр.
    public int LengthMeters => NodeIds.Length - 1;
    public double TravelSeconds(double speed) => LengthMeters / speed;

    public bool TryStart(MobileRobot robot, MapNode start)
    {
        if (Status != RouteStatus.Planned || robot.Id != RobotId || !robot.CanAcceptRoute()
            || start.Id != StartNodeId || !robot.IsAt(start))
            return false;

        robot.Start();
        Status = RouteStatus.InProgress;
        return true;
    }

    public bool TryComplete(MobileRobot robot, MapNode end)
    {
        if (Status != RouteStatus.InProgress || robot.Id != RobotId
            || robot.Status != RobotStatus.Moving || end.Id != EndNodeId)
            return false;

        robot.Arrive(end);
        Status = RouteStatus.Completed;
        return true;
    }

    public bool TryCancel(MobileRobot robot)
    {
        if (robot.Id != RobotId || Status is RouteStatus.Completed or RouteStatus.Cancelled)
            return false;

        if (Status == RouteStatus.InProgress)
            robot.Stop();
        Status = RouteStatus.Cancelled;
        return true;
    }
}
