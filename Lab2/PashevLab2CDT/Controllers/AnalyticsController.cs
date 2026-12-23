using Microsoft.AspNetCore.Mvc;
using PashevLab2CDT.DTOs;
using PashevLab2CDT.Models;
using PashevLab2CDT.Services;

namespace PashevLab2CDT.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class AnalyticsController(IAnalyticsService service) : ControllerBase
{
    [HttpGet("robots-with-routes")]
    public ActionResult<IReadOnlyList<RobotRoutes>> RobotsWithRoutes() => Ok(service.RobotsWithRoutes());

    [HttpGet("routes-details")]
    public ActionResult<IReadOnlyList<RouteDetails>> RouteDetails() => Ok(service.RouteDetails());

    [HttpGet("available-robots")]
    public ActionResult<IReadOnlyList<MobileRobot>> AvailableRobots() => Ok(service.AvailableRobots());

    [HttpGet("most-used-nodes")]
    public ActionResult<IReadOnlyList<NodeUsage>> MostUsedNodes() => Ok(service.MostUsedNodes());
}
