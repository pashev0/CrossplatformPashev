using System.ComponentModel.DataAnnotations;

namespace PashevLab2CDT.DTOs;

public sealed class RouteRequest
{
    [Range(1, int.MaxValue)]
    public required int RobotId { get; init; }

    [Range(1, int.MaxValue)]
    public required int StartNodeId { get; init; }

    [Range(1, int.MaxValue)]
    public required int EndNodeId { get; init; }
}
