# ═══════════════════════════════════════════════════════════════════════════════
#  BridgeDoc SGED - Script de Gerenciamento do Sistema
#  Uso: .\manage.ps1 -Action [start|stop|restart|status]
# ═══════════════════════════════════════════════════════════════════════════════

param (
    [Parameter(Mandatory=$true)]
    [ValidateSet("start", "stop", "restart", "status")]
    [string]$Action
)

# ── Configuração ──────────────────────────────────────────────────────────────
$RootPath     = Split-Path -Parent $MyInvocation.MyCommand.Definition
$BackendPath  = Join-Path $RootPath "backend"
$FrontendPath = Join-Path $RootPath "apps\web"

# Portas do sistema
$PortBackend  = 3005   # NestJS API
$PortFrontend = 3000   # Vite Dev Server (apps/web)
$PortPostgres = 5432   # PostgreSQL (Docker)
$PortMinioApi = 9000   # MinIO API (Docker)
$PortMinioUI  = 9001   # MinIO Console (Docker)

$Separator = "=" * 60

# ── Funções Auxiliares ────────────────────────────────────────────────────────

function Write-Header {
    param([string]$Text)
    Write-Host ""
    Write-Host $Separator -ForegroundColor DarkGray
    Write-Host "  $Text" -ForegroundColor Cyan
    Write-Host $Separator -ForegroundColor DarkGray
}

function Write-Step {
    param([string]$Text, [string]$Color = "White")
    Write-Host "  > $Text" -ForegroundColor $Color
}

function Write-Success {
    param([string]$Text)
    Write-Host "  [OK] $Text" -ForegroundColor Green
}

function Write-Warn {
    param([string]$Text)
    Write-Host "  [!] $Text" -ForegroundColor Yellow
}

function Write-Err {
    param([string]$Text)
    Write-Host "  [X] $Text" -ForegroundColor Red
}

function Test-PortInUse {
    param([int]$Port)
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    return ($null -ne $conn)
}

function Get-ProcessOnPort {
    param([int]$Port)
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    if ($conn) {
        $procId = $conn.OwningProcess | Select-Object -First 1
        $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
        return @{ PID = $procId; Name = $proc.ProcessName }
    }
    return $null
}

function Stop-PortProcess {
    param([int]$Port, [string]$ServiceName)
    $info = Get-ProcessOnPort -Port $Port
    if ($info) {
        Write-Step "Encerrando $ServiceName na porta $Port (PID: $($info.PID), Processo: $($info.Name))..."
        Stop-Process -Id $info.PID -Force -ErrorAction SilentlyContinue
        Start-Sleep -Milliseconds 500
        
        # Verificar se encerrou
        if (Test-PortInUse -Port $Port) {
            Write-Err "Porta $Port ainda em uso. Tentando novamente..."
            $info2 = Get-ProcessOnPort -Port $Port
            if ($info2) { Stop-Process -Id $info2.PID -Force -ErrorAction SilentlyContinue }
        }
        Write-Success "$ServiceName encerrado."
    } else {
        Write-Step "$ServiceName não está rodando na porta $Port." "DarkGray"
    }
}

function Wait-ForPort {
    param([int]$Port, [string]$ServiceName, [int]$TimeoutSeconds = 30)
    Write-Step "Aguardando $ServiceName na porta $Port..." "DarkGray"
    $elapsed = 0
    while ($elapsed -lt $TimeoutSeconds) {
        if (Test-PortInUse -Port $Port) {
            Write-Success "$ServiceName disponível na porta $Port"
            return $true
        }
        Start-Sleep -Seconds 1
        $elapsed++
    }
    Write-Warn "$ServiceName não respondeu após ${TimeoutSeconds}s"
    return $false
}

# ── Ações Principais ─────────────────────────────────────────────────────────

function Start-System {
    Write-Header "INICIANDO BRIDGEDOC SGED"

    # 1. Verificar conflitos de porta
    Write-Step "Verificando portas..."
    $conflicts = @()
    foreach ($port in @($PortBackend, $PortFrontend)) {
        if (Test-PortInUse -Port $port) {
            $info = Get-ProcessOnPort -Port $port
            $conflicts += @{ Port = $port; Info = $info }
        }
    }

    if ($conflicts.Count -gt 0) {
        Write-Warn "Conflitos de porta detectados:"
        foreach ($c in $conflicts) {
            Write-Warn "  Porta $($c.Port) em uso por $($c.Info.Name) (PID: $($c.Info.PID))"
        }
        $answer = Read-Host "  Deseja encerrar esses processos? (S/n)"
        if ($answer -eq '' -or $answer -match '^[Ss]') {
            foreach ($c in $conflicts) {
                Stop-Process -Id $c.Info.PID -Force -ErrorAction SilentlyContinue
            }
            Start-Sleep -Seconds 1
            Write-Success "Processos conflitantes encerrados."
        } else {
            Write-Err "Inicio cancelado. Resolva os conflitos manualmente."
            return
        }
    }
    Write-Success "Portas livres."

    # 2. Docker (PostgreSQL + MinIO)
    Write-Step "Iniciando dependências Docker (PostgreSQL + MinIO)..."
    Push-Location $RootPath
    try {
        docker compose up -d postgres minio 2>&1 | Out-Null
        Write-Success "Containers Docker iniciados."
    } catch {
        Write-Err "Falha ao iniciar Docker. Verifique se o Docker Desktop está rodando."
        Pop-Location
        return
    }
    Pop-Location

    # Aguardar PostgreSQL
    Wait-ForPort -Port $PortPostgres -ServiceName "PostgreSQL" -TimeoutSeconds 20 | Out-Null

    # 3. Backend (NestJS)
    Write-Step "Iniciando Backend (NestJS) na porta $PortBackend..."
    $backendEnv = @{
        PORT = "$PortBackend"
    }
    $envString = ($backendEnv.GetEnumerator() | ForEach-Object { "`$env:$($_.Key)='$($_.Value)'" }) -join "; "
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$BackendPath'; $envString; Write-Host '  [Backend] Iniciando NestJS na porta $PortBackend...' -ForegroundColor Cyan; npm run start:dev" -WindowStyle Normal

    # 4. Frontend (Vite - apps/web)
    Write-Step "Iniciando Frontend (Vite) na porta $PortFrontend..."
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$FrontendPath'; Write-Host '  [Frontend] Iniciando Vite na porta $PortFrontend...' -ForegroundColor Cyan; npm run dev" -WindowStyle Normal

    # 5. Resumo
    Write-Host ""
    Write-Header "SISTEMA INICIADO"
    Write-Host ""
    Write-Host "  +------------------------------------------------+" -ForegroundColor DarkGray
    Write-Host "  |  Frontend:      " -NoNewline -ForegroundColor DarkGray
    Write-Host "http://localhost:$PortFrontend" -NoNewline -ForegroundColor White
    Write-Host "      |" -ForegroundColor DarkGray
    Write-Host "  |  Backend API:   " -NoNewline -ForegroundColor DarkGray
    Write-Host "http://localhost:$PortBackend" -NoNewline -ForegroundColor White
    Write-Host "      |" -ForegroundColor DarkGray
    Write-Host "  |  MinIO Console: " -NoNewline -ForegroundColor DarkGray
    Write-Host "http://localhost:$PortMinioUI" -NoNewline -ForegroundColor White
    Write-Host "      |" -ForegroundColor DarkGray
    Write-Host "  |  PostgreSQL:    " -NoNewline -ForegroundColor DarkGray
    Write-Host "localhost:$PortPostgres" -NoNewline -ForegroundColor White
    Write-Host "           |" -ForegroundColor DarkGray
    Write-Host "  +------------------------------------------------+" -ForegroundColor DarkGray
    Write-Host ""
}

function Stop-System {
    Write-Header "PARANDO BRIDGEDOC SGED"

    # 1. Frontend
    Stop-PortProcess -Port $PortFrontend -ServiceName "Frontend (Vite)"

    # 2. Backend
    Stop-PortProcess -Port $PortBackend -ServiceName "Backend (NestJS)"

    # 3. Docker
    Write-Step "Parando containers Docker..."
    Push-Location $RootPath
    try {
        docker compose down 2>&1 | Out-Null
        Write-Success "Containers Docker encerrados."
    } catch {
        Write-Warn "Falha ao parar Docker (pode já estar parado)."
    }
    Pop-Location

    Write-Host ""
    Write-Header "SISTEMA PARADO"
    Write-Host ""
}

function Get-SystemStatus {
    Write-Header "STATUS DO BRIDGEDOC SGED"
    Write-Host ""

    # Docker
    Write-Step "Containers Docker:" "Cyan"
    Push-Location $RootPath
    try {
        $dockerStatus = docker compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}" 2>&1
        if ($dockerStatus) {
            $dockerStatus | ForEach-Object { Write-Host "    $_" }
        } else {
            Write-Host "    Nenhum container ativo." -ForegroundColor DarkGray
        }
    } catch {
        Write-Err "Docker não disponível."
    }
    Pop-Location

    Write-Host ""
    Write-Step "Serviços:" "Cyan"

    # Serviços
    $services = @(
        @{ Name = "Frontend (Vite)";  Port = $PortFrontend },
        @{ Name = "Backend (NestJS)"; Port = $PortBackend },
        @{ Name = "PostgreSQL";       Port = $PortPostgres },
        @{ Name = "MinIO API";        Port = $PortMinioApi },
        @{ Name = "MinIO Console";    Port = $PortMinioUI }
    )

    foreach ($svc in $services) {
        if (Test-PortInUse -Port $svc.Port) {
            $info = Get-ProcessOnPort -Port $svc.Port
            $pidText = if ($info) { " (PID: $($info.PID))" } else { "" }
            Write-Host "    [*] $($svc.Name) - porta $($svc.Port)$pidText" -ForegroundColor Green
        } else {
            Write-Host "    [ ] $($svc.Name) - porta $($svc.Port)" -ForegroundColor Red
        }
    }

    Write-Host ""
}

# ── Execução ──────────────────────────────────────────────────────────────────

switch ($Action) {
    "start"   { Start-System }
    "stop"    { Stop-System }
    "restart" {
        Stop-System
        Write-Step "Aguardando 3 segundos..." "DarkGray"
        Start-Sleep -Seconds 3
        Start-System
    }
    "status"  { Get-SystemStatus }
}
