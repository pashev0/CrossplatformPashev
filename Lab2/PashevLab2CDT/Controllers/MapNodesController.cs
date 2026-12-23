using PashevLab2CDT.DTOs;
using PashevLab2CDT.Models;
using PashevLab2CDT.Services;

namespace PashevLab2CDT.Controllers;

public sealed class MapNodesController(IMapNodeService service)
    : CrudController<MapNode, MapNodeRequest>(service)
{
}
