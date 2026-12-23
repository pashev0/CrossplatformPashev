namespace PashevLab2CDT.Models;

public sealed class MobileRobot : IEntity
{
    public int Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public int X { get; private set; }
    public int Y { get; private set; }
    public double SpeedMetersPerSecond { get; private set; }
    public RobotStatus Status { get; private set; } = RobotStatus.Idle;

    private MobileRobot() { }

    public MobileRobot(string name, int x, int y, double speed) => Configure(name, x, y, speed);

    public bool IsAt(MapNode node) => X == node.X && Y == node.Y;
    public bool CanAcceptRoute() => Status != RobotStatus.Moving && SpeedMetersPerSecond > 0;

    public void Configure(string name, int x, int y, double speed)
    {
        if (Status == RobotStatus.Moving || !double.IsFinite(speed) || speed <= 0)
            throw new InvalidOperationException("Недопустимое состояние или скорость робота.");

        Name = name.Trim();
        X = x;
        Y = y;
        SpeedMetersPerSecond = speed;
    }

    internal void Start() => Status = RobotStatus.Moving;
    internal void Stop() => Status = RobotStatus.Stopped;

    internal void Arrive(MapNode destination)
    {
        X = destination.X;
        Y = destination.Y;
        Status = RobotStatus.Idle;
    }
}
