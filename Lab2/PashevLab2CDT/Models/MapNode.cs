namespace PashevLab2CDT.Models;

public sealed class MapNode : IEntity
{
    public int Id { get; private set; }
    public int X { get; private set; }
    public int Y { get; private set; }
    public bool IsObstacle { get; private set; }

    public MapNode(int x, int y, bool isObstacle) => Configure(x, y, isObstacle);

    public void Configure(int x, int y, bool isObstacle)
    {
        X = x;
        Y = y;
        IsObstacle = isObstacle;
    }

    public int ManhattanDistanceTo(MapNode other) => Math.Abs(X - other.X) + Math.Abs(Y - other.Y);

    public IEnumerable<(int X, int Y)> Neighbors()
    {
        yield return (X + 1, Y);
        yield return (X - 1, Y);
        yield return (X, Y + 1);
        yield return (X, Y - 1);
    }
}
