using PashevLab2CDT.Common;
using PashevLab2CDT.Data;
using PashevLab2CDT.DTOs;
using PashevLab2CDT.Models;
using static PashevLab2CDT.Common.Result<PashevLab2CDT.Models.MobileRobot>;

namespace PashevLab2CDT.Services;

public interface IRobotService : ICrudService<MobileRobot, RobotRequest> { }

public sealed class RobotService(IRobotRepository repository) : IRobotService
{
    public IReadOnlyList<MobileRobot> GetAll() => repository.List<MobileRobot>();

    public Result<MobileRobot> GetById(int id) =>
        repository.Find<MobileRobot>(id) is { } robot ? Ok(robot) : Missing();

    public Result<MobileRobot> Create(RobotRequest request) =>
        repository.Write(() => Save(null, request));

    public Result<MobileRobot> Update(int id, RobotRequest request) =>
        repository.Write(() => Save(id, request));

    private Result<MobileRobot> Save(int? id, RobotRequest request)
    {
        if (request.Name.Trim().Length < 2)
            return Fail(ErrorKind.Invalid, "Имя должно содержать хотя бы два символа.");
        if (!repository.Exists<MapNode>(n => n.X == request.X && n.Y == request.Y && !n.IsObstacle))
            return Fail(ErrorKind.Invalid, "Поместите робота в проходимую клетку карты.");

        if (id is null)
        {
            var created = new MobileRobot(request.Name, request.X, request.Y, request.SpeedMetersPerSecond);
            repository.Add(created);
            return Ok(created);
        }

        var robot = repository.Find<MobileRobot>(id.Value);
        if (robot is null)
            return Missing();
        if (!robot.CanAcceptRoute())
            return Fail(ErrorKind.Conflict, "Нельзя менять движущегося робота.");

        robot.Configure(request.Name, request.X, request.Y, request.SpeedMetersPerSecond);
        return Ok(robot);
    }

    public Result<MobileRobot> Delete(int id) => repository.Write(() =>
    {
        var robot = repository.Find<MobileRobot>(id);
        if (robot is null)
            return Missing();
        if (repository.Exists<RobotRoute>(r => r.RobotId == id))
            return Fail(ErrorKind.Conflict, "Сначала удалите маршруты робота.");

        repository.Remove(robot);
        return Ok(robot);
    });

    private static Result<MobileRobot> Missing() => Fail(ErrorKind.Missing, "Робот не найден.");
}
