using PashevLab2CDT.Models;

namespace PashevLab2CDT.DTOs;

public sealed record RobotRoutes(int RobotId, string Name, RobotStatus Status, int[] RouteIds);
public sealed record RouteDetails(int RouteId, string Robot, RouteStatus Status, MapNode Start,
    MapNode End, int[] NodeIds, int LengthMeters, double EstimatedTravelTimeSeconds);
public sealed record NodeUsage(int NodeId, int X, int Y, int RouteCount);
