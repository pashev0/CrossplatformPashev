using PashevLab2CDT.Common;
using PashevLab2CDT.Data;
using PashevLab2CDT.DTOs;
using PashevLab2CDT.Models;
using static PashevLab2CDT.Common.Result<PashevLab2CDT.Models.RobotRoute>;

namespace PashevLab2CDT.Services;

public interface IRouteService : ICrudService<RobotRoute, RouteRequest>
{
    Result<RobotRoute> Start(int id);
    Result<RobotRoute> Complete(int id);
    Result<RobotRoute> Cancel(int id);
}

public sealed class RouteService(IRobotRepository repository, IPathFinder pathFinder) : IRouteService
{
    public IReadOnlyList<RobotRoute> GetAll() => repository.List<RobotRoute>();

    public Result<RobotRoute> GetById(int id) =>
        repository.Find<RobotRoute>(id) is { } route ? Ok(route) : Missing();

    public Result<RobotRoute> Create(RouteRequest request) =>
        repository.Write(() => Plan(null, request));

    public Result<RobotRoute> Update(int id, RouteRequest request) =>
        repository.Write(() => Plan(id, request));

    private Result<RobotRoute> Plan(int? id, RouteRequest request)
    {
        RobotRoute? route = null;
        if (id.HasValue)
        {
            route = repository.Find<RobotRoute>(id.Value);
            if (route is null)
                return Missing();
            if (route.Status != RouteStatus.Planned)
                return Fail(ErrorKind.Conflict, "Изменять можно только запланированный маршрут.");
        }

        var robot = repository.Find<MobileRobot>(request.RobotId);
        if (robot is null)
            return Fail(ErrorKind.Missing, "Робот не найден.");
        if (!robot.CanAcceptRoute())
            return Fail(ErrorKind.Conflict, "Робот занят.");

        var start = repository.Find<MapNode>(request.StartNodeId);
        var end = repository.Find<MapNode>(request.EndNodeId);
        if (start is null || end is null)
            return Fail(ErrorKind.Missing, "Узел начала или конца пути не найден.");
        if (start.Id == end.Id || start.IsObstacle || end.IsObstacle)
            return Fail(ErrorKind.Invalid, "Выберите две разные проходимые клетки.");
        if (!robot.IsAt(start))
            return Fail(ErrorKind.Conflict, "Начальная клетка не совпадает с положением робота.");

        var path = pathFinder.FindPath(repository.List<MapNode>(), start, end);
        if (path.Length == 0)
            return Fail(ErrorKind.Unreachable, "Между клетками нет прохода.");

        if (route is null)
        {
            route = new RobotRoute(robot.Id, path);
            repository.Add(route);
        }
        else
        {
            route.Replan(robot.Id, path);
        }
        return Ok(route);
    }

    public Result<RobotRoute> Delete(int id) => repository.Write(() =>
    {
        var route = repository.Find<RobotRoute>(id);
        if (route is null)
            return Missing();
        if (route.Status == RouteStatus.InProgress)
            return Fail(ErrorKind.Conflict, "Сначала завершите или отмените движение.");

        repository.Remove(route);
        return Ok(route);
    });

    public Result<RobotRoute> Start(int id) => ChangeState(id, (route, robot) =>
        repository.Find<MapNode>(route.StartNodeId) is { } start && route.TryStart(robot, start),
        "Для запуска нужен запланированный маршрут и свободный робот в начальной клетке.");

    public Result<RobotRoute> Complete(int id) => ChangeState(id, (route, robot) =>
        repository.Find<MapNode>(route.EndNodeId) is { } end && route.TryComplete(robot, end),
        "Завершить можно только выполняемый маршрут.");

    public Result<RobotRoute> Cancel(int id) => ChangeState(id,
        (route, robot) => route.TryCancel(robot), "Маршрут уже завершён или отменён.");

    private Result<RobotRoute> ChangeState(int id, Func<RobotRoute, MobileRobot, bool> change, string error)
        => repository.Write(() =>
        {
            var route = repository.Find<RobotRoute>(id);
            if (route is null)
                return Missing();

            var robot = repository.Find<MobileRobot>(route.RobotId);
            if (robot is null)
                return Fail(ErrorKind.Missing, "Робот не найден.");

            return change(route, robot) ? Ok(route) : Fail(ErrorKind.Conflict, error);
        });

    private static Result<RobotRoute> Missing() => Fail(ErrorKind.Missing, "Маршрут не найден.");
}
