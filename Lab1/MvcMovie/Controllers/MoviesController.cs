using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MvcMovie.Data;
using MvcMovie.Models;

namespace MvcMovie.Controllers;

public class MoviesController(MovieContext db) : Controller
{
    public async Task<IActionResult> Index()
    {
        return View(await db.Movies.AsNoTracking().OrderBy(movie => movie.Id).ToListAsync());
    }

    public async Task<IActionResult> Details(int id)
    {
        var movie = await db.Movies.FindAsync(id);
        return movie is null ? NotFound() : View(movie);
    }

    public IActionResult Create()
    {
        return View(new Movie());
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Create([Bind("Title,ReleaseDate,Genre,Price")] Movie movie)
    {
        if (!ModelState.IsValid)
            return View(movie);

        db.Movies.Add(movie);
        await db.SaveChangesAsync();
        return RedirectToAction(nameof(Index));
    }

    public async Task<IActionResult> Edit(int id)
    {
        var movie = await db.Movies.FindAsync(id);
        return movie is null ? NotFound() : View(movie);
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Edit([FromRoute] int id, [Bind("Id,Title,ReleaseDate,Genre,Price")] Movie input)
    {
        if (id != input.Id)
            return BadRequest();

        var movie = await db.Movies.FindAsync(id);
        if (movie is null)
            return NotFound();

        if (!ModelState.IsValid)
            return View(input);

        movie.Title = input.Title;
        movie.ReleaseDate = input.ReleaseDate;
        movie.Genre = input.Genre;
        movie.Price = input.Price;

        await db.SaveChangesAsync();
        return RedirectToAction(nameof(Index));
    }

    public async Task<IActionResult> Delete(int id)
    {
        var movie = await db.Movies.FindAsync(id);
        return movie is null ? NotFound() : View(movie);
    }

    [HttpPost, ActionName("Delete")]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> DeleteConfirmed([FromRoute] int id)
    {
        var movie = await db.Movies.FindAsync(id);
        if (movie is null)
            return NotFound();

        db.Movies.Remove(movie);
        await db.SaveChangesAsync();
        return RedirectToAction(nameof(Index));
    }
}
