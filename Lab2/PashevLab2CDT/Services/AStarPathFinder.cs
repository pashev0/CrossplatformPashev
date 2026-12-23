using PashevLab2CDT.Models;

namespace PashevLab2CDT.Services;

public interface IPathFinder
{
    int[] FindPath(IEnumerable<MapNode> map, MapNode start, MapNode goal);
}

public sealed class AStarPathFinder : IPathFinder
{
    public int[] FindPath(IEnumerable<MapNode> map, MapNode start, MapNode goal)
    {
        if (start.IsObstacle || goal.IsObstacle)
            return [];

        var cells = map.Where(n => !n.IsObstacle).ToDictionary(n => (n.X, n.Y));
        var queue = new PriorityQueue<MapNode, int>();
        var previous = new Dictionary<int, int>();
        var cost = new Dictionary<int, int> { [start.Id] = 0 };
        queue.Enqueue(start, start.ManhattanDistanceTo(goal));

        while (queue.TryDequeue(out var current, out var priority))
        {
            // Пропускаем устаревшую запись, если уже найден более короткий путь.
            if (priority > cost[current.Id] + current.ManhattanDistanceTo(goal))
                continue;
            if (current.Id == goal.Id)
                return RestorePath(previous, goal.Id);

            foreach (var coordinate in current.Neighbors())
            {
                if (!cells.TryGetValue(coordinate, out var next))
                    continue;

                var candidate = cost[current.Id] + 1;
                if (candidate >= cost.GetValueOrDefault(next.Id, int.MaxValue))
                    continue;

                previous[next.Id] = current.Id;
                cost[next.Id] = candidate;
                queue.Enqueue(next, candidate + next.ManhattanDistanceTo(goal));
            }
        }

        return [];
    }

    private static int[] RestorePath(Dictionary<int, int> previous, int id)
    {
        var path = new Stack<int>();
        path.Push(id);
        while (previous.TryGetValue(id, out var parent))
        {
            path.Push(parent);
            id = parent;
        }
        return path.ToArray();
    }
}
