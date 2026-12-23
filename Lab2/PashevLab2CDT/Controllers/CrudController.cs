using Microsoft.AspNetCore.Mvc;
using PashevLab2CDT.Common;
using PashevLab2CDT.Models;
using PashevLab2CDT.Services;

namespace PashevLab2CDT.Controllers;

[ApiController]
[Route("api/[controller]")]
public abstract class CrudController<T, TRequest>(ICrudService<T, TRequest> service) : ControllerBase
    where T : class, IEntity
    where TRequest : class
{
    [HttpGet]
    public ActionResult<IReadOnlyList<T>> GetAll() => Ok(service.GetAll());

    [HttpGet("{id:int}")]
    public ActionResult<T> GetById(int id) => Respond(service.GetById(id), value => Ok(value));

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    public ActionResult<T> Create([FromBody] TRequest request) =>
        Respond(service.Create(request), item => CreatedAtAction(nameof(GetById), new { item.Id }, item));

    [HttpPut("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public IActionResult Update(int id, [FromBody] TRequest request) =>
        Respond(service.Update(id, request), _ => NoContent());

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public IActionResult Delete(int id) => Respond(service.Delete(id), _ => NoContent());

    protected ActionResult Respond(Result<T> result, Func<T, ActionResult> onSuccess)
    {
        if (result is Result<T>.Success success)
            return onSuccess(success.Value);

        var failure = (Result<T>.Failure)result;
        var status = failure.Kind switch
        {
            ErrorKind.Invalid => StatusCodes.Status400BadRequest,
            ErrorKind.Missing => StatusCodes.Status404NotFound,
            ErrorKind.Conflict => StatusCodes.Status409Conflict,
            ErrorKind.Unreachable => StatusCodes.Status422UnprocessableEntity,
            _ => StatusCodes.Status500InternalServerError
        };
        return Problem(detail: failure.Message, statusCode: status);
    }
}
