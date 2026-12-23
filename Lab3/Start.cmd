@echo off
setlocal
cd /d "%~dp0"
where npm.cmd >nul 2>nul || goto :missing
where dotnet >nul 2>nul || goto :missing
set "API=%~dp0..\Lab2\PashevLab2CDT"
if not exist "%API%\PashevLab2CDT.csproj" (
 echo Place Lab3 next to Lab2 in CrossplatformPashev.
 pause
 exit /b 1
)
if not exist "node_modules\.bin\ng.cmd" (
 call npm.cmd ci
 if errorlevel 1 goto :failed
)
curl.exe -fsS --max-time 2 http://127.0.0.1:5080/health >nul 2>nul
if errorlevel 1 start "Lab2 Web API" /D "%API%" cmd.exe /k dotnet run --launch-profile http
echo Login: operator / robot123
call npm.cmd start -- --open
if errorlevel 1 goto :failed
exit /b
:missing
echo Install Node.js 22.12+ 22.x or 24.x and .NET 9 SDK.
:failed
pause
exit /b 1
