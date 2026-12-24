using Microsoft.AspNetCore.Mvc;

namespace MvcMovie.Controllers;

public class HelloWorldController : Controller
{
    public IActionResult Index()
    {
        return View();
    }

    public IActionResult Welcome(string name = "Alexander", int numTimes = 1)
    {
        ViewData["Name"] = name;
        ViewData["NumTimes"] = Math.Clamp(numTimes, 1, 10);
        return View();
    }
}
