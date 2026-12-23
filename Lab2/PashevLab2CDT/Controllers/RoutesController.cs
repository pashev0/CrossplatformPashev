using Microsoft.AspNetCore.Mvc;
using PashevLab2CDT.DTOs;
using PashevLab2CDT.Models;
using PashevLab2CDT.Services;

namespace PashevLab2CDT.Controllers;

public sealed class RoutesController(IRouteService service)
    : CrudController<RobotRoute, RouteRequest>(service)
{
    [HttpPost("{id:int}/start")]
    public ActionResult<RobotRoute> Start(int id) => Respond(service.Start(id), route => Ok(route));

    [HttpPost("{id:int}/complete")]
    public ActionResult<RobotRoute> Complete(int id) => Respond(service.Complete(id), route => Ok(route));

    [HttpPost("{id:int}/cancel")]
    public ActionResult<RobotRoute> Cancel(int id) => Respond(service.Cancel(id), route => Ok(route));
}
