using System.ComponentModel.DataAnnotations;

namespace PashevLab2CDT.DTOs;

public sealed class MapNodeRequest
{
    [Range(0, 1000)]
    public required int X { get; init; }

    [Range(0, 1000)]
    public required int Y { get; init; }

    public required bool IsObstacle { get; init; }
}
