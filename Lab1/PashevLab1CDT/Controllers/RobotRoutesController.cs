using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PashevLab1CDT.Data;
using PashevLab1CDT.Models;

namespace PashevLab1CDT.Controllers;

public sealed class RobotRoutesController(RouteDbContext context) : Controller
{
    // GET: /RobotRoutes
    public async Task<IActionResult> Index()
    {
        var routes = await context.RobotRoutes.AsNoTracking().OrderBy(route => route.Id).ToListAsync();
        return View(routes);
    }

    // GET: /RobotRoutes/Details/1
    public async Task<IActionResult> Details(int id)
    {
        var route = await context.RobotRoutes.AsNoTracking().FirstOrDefaultAsync(item => item.Id == id);
        return route is null ? NotFound() : View(route);
    }

    [HttpGet]
    public IActionResult Create() => View(new RobotRoute());

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Create(
        [Bind("Name,RobotName,StartX,StartY,EndX,EndY,Speed")] RobotRoute route)
    {
        if (!ModelState.IsValid)
            return View(route);

        route.Name = route.Name.Trim();
        route.RobotName = route.RobotName.Trim();
        context.RobotRoutes.Add(route);
        await context.SaveChangesAsync();
        return RedirectToAction(nameof(Index));
    }

    [HttpGet]
    public async Task<IActionResult> Edit(int id)
    {
        var route = await context.RobotRoutes.FindAsync(id);
        return route is null ? NotFound() : View(route);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Edit(int id,
        [Bind("Id,Name,RobotName,StartX,StartY,EndX,EndY,Speed")] RobotRoute route)
    {
        if (id != route.Id)
            return BadRequest();

        if (!ModelState.IsValid)
            return View(route);

        var storedRoute = await context.RobotRoutes.FindAsync(id);
        if (storedRoute is null)
            return NotFound();

        storedRoute.Name = route.Name.Trim();
        storedRoute.RobotName = route.RobotName.Trim();
        storedRoute.StartX = route.StartX;
        storedRoute.StartY = route.StartY;
        storedRoute.EndX = route.EndX;
        storedRoute.EndY = route.EndY;
        storedRoute.Speed = route.Speed;
        try
        {
            await context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            return NotFound();
        }

        return RedirectToAction(nameof(Index));
    }

    [HttpGet]
    public async Task<IActionResult> Delete(int id)
    {
        var route = await context.RobotRoutes.AsNoTracking().FirstOrDefaultAsync(item => item.Id == id);
        return route is null ? NotFound() : View(route);
    }

    [HttpPost, ActionName("Delete")]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> DeleteConfirmed(int id)
    {
        var route = await context.RobotRoutes.FindAsync(id);
        if (route is null)
            return NotFound();

        context.RobotRoutes.Remove(route);
        try
        {
            await context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            return NotFound();
        }

        return RedirectToAction(nameof(Index));
    }
}
