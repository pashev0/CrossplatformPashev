using PashevLab2CDT.Common;
using PashevLab2CDT.Data;
using PashevLab2CDT.DTOs;
using PashevLab2CDT.Models;
using static PashevLab2CDT.Common.Result<PashevLab2CDT.Models.MapNode>;

namespace PashevLab2CDT.Services;

public interface IMapNodeService : ICrudService<MapNode, MapNodeRequest> { }

public sealed class MapNodeService(IRobotRepository repository) : IMapNodeService
{
    public IReadOnlyList<MapNode> GetAll() => repository.List<MapNode>();

    public Result<MapNode> GetById(int id) =>
        repository.Find<MapNode>(id) is { } node ? Ok(node) : Missing();

    public Result<MapNode> Create(MapNodeRequest request) => repository.Write(() =>
    {
        if (repository.Exists<MapNode>(n => n.X == request.X && n.Y == request.Y))
            return Duplicate();

        var node = new MapNode(request.X, request.Y, request.IsObstacle);
        repository.Add(node);
        return Ok(node);
    });

    public Result<MapNode> Update(int id, MapNodeRequest request) => repository.Write(() =>
    {
        var node = repository.Find<MapNode>(id);
        if (node is null)
            return Missing();
        if (node.X == request.X && node.Y == request.Y && node.IsObstacle == request.IsObstacle)
            return Ok(node);
        if (IsUsed(node))
            return InUse();
        if (repository.Exists<MapNode>(n => n.Id != id && n.X == request.X && n.Y == request.Y))
            return Duplicate();

        node.Configure(request.X, request.Y, request.IsObstacle);
        return Ok(node);
    });

    public Result<MapNode> Delete(int id) => repository.Write(() =>
    {
        var node = repository.Find<MapNode>(id);
        if (node is null)
            return Missing();
        if (IsUsed(node))
            return InUse();

        repository.Remove(node);
        return Ok(node);
    });

    private bool IsUsed(MapNode node) =>
        repository.Exists<MobileRobot>(r => r.X == node.X && r.Y == node.Y)
        || repository.Exists<RobotRoute>(r => r.NodeIds.Contains(node.Id));

    private static Result<MapNode> Missing() => Fail(ErrorKind.Missing, "Узел не найден.");
    private static Result<MapNode> Duplicate() => Fail(ErrorKind.Conflict, "Клетка уже существует.");
    private static Result<MapNode> InUse() => Fail(ErrorKind.Conflict, "Узел занят роботом или входит в маршрут.");
}
