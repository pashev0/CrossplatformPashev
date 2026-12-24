export type Kind = 'Robots' | 'MapNodes' | 'Routes';
export type Command = 'start' | 'complete' | 'cancel';
export interface Point {
  id: number;
  x: number;
  y: number;
}
export interface Cell extends Point {
  isObstacle: boolean;
}
export interface Robot extends Point {
  name: string;
  speedMetersPerSecond: number;
  status: 'Idle' | 'Moving' | 'Stopped';
}
export interface Trip {
  id: number;
  robotId: number;
  startNodeId: number;
  endNodeId: number;
  nodeIds: number[];
  lengthMeters: number;
  status: 'Planned' | 'InProgress' | 'Completed' | 'Cancelled';
}
export type Entity = Robot | Cell | Trip;
export interface EntityByKind {
  Robots: Robot;
  MapNodes: Cell;
  Routes: Trip;
}

export type RequestByKind = {
  Robots: Omit<Robot, 'id' | 'status'>;
  MapNodes: Omit<Cell, 'id'>;
  Routes: Pick<Trip, 'robotId' | 'startNodeId' | 'endNodeId'>;
};

export type Mutation = {
  [K in Kind]: { kind: K; body: RequestByKind[K] };
}[Kind];

export interface Details extends Pick<Trip, 'nodeIds' | 'lengthMeters' | 'status'> {
  routeId: number;
  robot: string;
  start: Cell;
  end: Cell;
  estimatedTravelTimeSeconds: number;
}
export interface Fleet {
  robotId: number;
  name: string;
  routeIds: number[];
}
export interface Usage extends Omit<Point, 'id'> {
  nodeId: number;
  routeCount: number;
}

export interface WorkspaceData {
  Robots: Robot[];
  MapNodes: Cell[];
  Routes: Trip[];
}
export interface AnalyticsData {
  fleet: Fleet[];
  details: Details[];
  free: Robot[];
  usage: Usage[];
}
