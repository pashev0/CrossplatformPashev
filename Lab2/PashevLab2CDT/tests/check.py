"""Integration checks. Run with Python 3.9+ from any directory."""
import json
import os
import socket
import subprocess
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
DLL = ROOT / "bin/Debug/net9.0/PashevLab2CDT.dll"
with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    BASE = f"http://127.0.0.1:{sock.getsockname()[1]}"


@contextmanager
def server(folder):
    env = dict(os.environ, ASPNETCORE_ENVIRONMENT="Development",
               DOTNET_ENVIRONMENT="Development", ASPNETCORE_URLS=BASE,
               ConnectionStrings__Robots=f"Data Source={folder}/test.db;Foreign Keys=True",
               Logging__LogLevel__Default="Warning")
    app = subprocess.Popen(["dotnet", DLL], cwd=ROOT, env=env)
    try:
        for _ in range(150):
            if app.poll() is not None:
                raise RuntimeError("Server exited")
            try:
                with urlopen(BASE + "/health", timeout=2) as response:
                    if response.status == 200:
                        break
            except URLError:
                time.sleep(0.1)
        else:
            raise TimeoutError("Server did not start")
        yield
    finally:
        app.terminate()
        app.wait(timeout=15)


def call(method, path, status=200, data=None):
    url = BASE + (path if path.startswith("/") else "/api/" + path)
    body = None if data is None else json.dumps(data).encode()
    request = Request(url, method=method, data=body, headers={"Content-Type": "application/json"})
    try:
        response = urlopen(request, timeout=15)
    except HTTPError as exc:
        response = exc
    with response:
        raw = response.read()
        if status is None:
            return response.status
        assert response.status == status, (method, path, response.status, raw)
        value = json.loads(raw) if raw else None
        if status == 201:
            assert response.headers["Location"].endswith("/" + str(value["id"]))
        print(method, path, status)
        return value


def check():
    spec = call("GET", "/swagger/v1/swagger.json")
    assert sum(map(len, spec["paths"].values())) == 22
    assert len(call("GET", "Robots")) == 2
    assert len(call("GET", "Routes")) == 1
    nodes = {n["id"]: n for n in call("GET", "MapNodes")}
    assert len(nodes) == 49
    report = "Analytics/"
    first = call("GET", report + "routes-details")[0]
    assert first["lengthMeters"] == 6 and first["estimatedTravelTimeSeconds"] == 5
    assert call("GET", report + "robots-with-routes")[1]["routeIds"] == []
    call("DELETE", "MapNodes/4", 409)
    call("DELETE", "Robots/1", 409)
    node = dict(x=90, y=90, isObstacle=False)
    isolated = call("POST", "MapNodes", 201, node)["id"]
    cell = f"MapNodes/{isolated}"
    call("POST", "MapNodes", 409, node)
    call("PUT", cell, 204, dict(node, y=91))
    assert call("GET", cell)["y"] == 91
    robot = dict(name="Test", x=1, y=2, speedMetersPerSecond=2)
    call("POST", "Robots", 400, dict(robot, speedMetersPerSecond=0))
    call("POST", "Robots", 400, {"name": "Bad"})
    rid = call("POST", "Robots", 201, robot)["id"]
    item = f"Robots/{rid}"
    call("PUT", item, 204, dict(robot, name="Test2"))
    assert call("GET", item)["name"] == "Test2"
    plan = dict(robotId=rid, startNodeId=16, endNodeId=20)
    call("POST", "Routes", 422, dict(plan, endNodeId=isolated))
    call("POST", "Routes", 400, dict(plan, endNodeId=18))
    call("POST", "Routes", 409, dict(plan, startNodeId=1))
    route = call("POST", "Routes", 201, plan)
    path = [nodes[i] for i in route["nodeIds"]]
    assert len(path) == 9 and all(not n["isObstacle"] for n in path)
    assert all(abs(a["x"]-b["x"])+abs(a["y"]-b["y"]) == 1 for a,b in zip(path,path[1:]))
    trip = "Routes/" + str(route["id"])
    call("PUT", trip, 204, dict(plan, endNodeId=17))
    assert call("GET", trip)["nodeIds"] == [16, 17]
    call("POST", trip + "/complete", 409)
    with ThreadPoolExecutor(2) as pool:
        codes = sorted(pool.map(lambda _: call("POST", trip + "/start", None), range(2)))
        assert codes == [200, 409], codes
    assert len(call("GET", report + "available-robots")) == 2
    call("DELETE", trip, 409)
    call("PUT", item, 409, robot)
    call("POST", trip + "/cancel")
    assert call("GET", item)["status"] == "Stopped"
    call("DELETE", trip, 204)
    call("DELETE", item, 204)
    call("DELETE", cell, 204)
    call("GET", cell, 404)
    assert len(call("GET", report + "most-used-nodes")) == 7
    call("POST", "Routes/1/start")
    call("POST", "Routes/1/complete")
    call("POST", "Routes/1/cancel", 409)


if __name__ == "__main__":
    subprocess.run(["dotnet", "build", "PashevLab2CDT.csproj"], cwd=ROOT, check=True)
    with tempfile.TemporaryDirectory() as temp:
        with server(temp):
            check()
        with server(temp):
            assert call("GET", "Robots/1")["x"] == 6
            assert call("GET", "Routes/1")["status"] == "Completed"
    print("All checks passed.")
