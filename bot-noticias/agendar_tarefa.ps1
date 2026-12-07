# Cria (ou atualiza) as tarefas agendadas do Windows do bot Relator.
#
#   RelatorioNoticias       seg-sex 08:00                    noticias.py         (resumo do dia; so dia de pregao)
#   RelatorTempoReal        todo dia, 07:10-20:10, de hora em hora  tempo_real.py  (ate 3 noticias por rodada)
#   RelatorDolarAbertura    seg-sex 10:20                    dolar.py abertura   (PTAX; so dia de pregao)
#   RelatorDolarFechamento  seg-sex 13:30                    dolar.py fechamento (PTAX; so dia de pregao)
#
# Uso:     powershell -ExecutionPolicy Bypass -File .\agendar_tarefa.ps1
# Remover: Unregister-ScheduledTask -TaskName <nome> -Confirm:$false
# Os horarios usam o relogio do Windows: ele precisa estar no fuso de Brasilia.
# O PC precisa estar ligado (ou em suspensao) e logado nesse periodo.

$pasta  = $PSScriptRoot
$python = Join-Path $pasta ".venv\Scripts\python.exe"
if (-not (Test-Path $python)) { throw "Ambiente virtual nao encontrado em $python. Rode a instalacao do README primeiro." }

function Novas-Configuracoes([int]$limiteMin, [int]$reinicios) {
    # StartWhenAvailable: se o PC estava desligado no horario, roda ao ligar (os scripts nao reenviam o que ja foi).
    # WakeToRun: acorda o PC da suspensao. RunOnlyIfNetworkAvailable: espera ter internet.
    # AllowStartIfOnBatteries / DontStopIfGoingOnBatteries: roda tambem fora da tomada.
    # IgnoreNew: se a rodada anterior ainda estiver rodando, a nova nao comeca.
    $s = New-ScheduledTaskSettingsSet -StartWhenAvailable -WakeToRun -RunOnlyIfNetworkAvailable `
           -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -MultipleInstances IgnoreNew `
           -ExecutionTimeLimit (New-TimeSpan -Minutes $limiteMin)
    if ($reinicios -gt 0) { $s.RestartCount = $reinicios; $s.RestartInterval = "PT5M" }
    return $s
}

function Registrar($nome, $argumentos, $gatilho, $config, $desc) {
    $acao = New-ScheduledTaskAction -Execute $python -Argument $argumentos -WorkingDirectory $pasta
    Register-ScheduledTask -TaskName $nome -Action $acao -Trigger $gatilho -Settings $config -Description $desc -Force | Out-Null
    Enable-ScheduledTask -TaskName $nome | Out-Null
}

$diasUteis = @("Monday", "Tuesday", "Wednesday", "Thursday", "Friday")

# Resumo do dia e dolar (os scripts pulam feriados sozinhos)
Registrar "RelatorioNoticias" "`"$pasta\noticias.py`"" `
    (New-ScheduledTaskTrigger -Weekly -DaysOfWeek $diasUteis -At "08:00") (Novas-Configuracoes 40 2) "Relator: resumo de noticias do dia"
Registrar "RelatorDolarAbertura" "`"$pasta\dolar.py`" abertura" `
    (New-ScheduledTaskTrigger -Weekly -DaysOfWeek $diasUteis -At "10:20") (Novas-Configuracoes 40 2) "Relator: dolar PTAX abertura"
Registrar "RelatorDolarFechamento" "`"$pasta\dolar.py`" fechamento" `
    (New-ScheduledTaskTrigger -Weekly -DaysOfWeek $diasUteis -At "13:30") (Novas-Configuracoes 40 2) "Relator: dolar PTAX fechamento"

# Tempo real: todo dia, de hora em hora, das 07:10 as 20:10 (o resumo das 8h pula o que a rodada das 07:10 ja enviou)
$gatilho = New-ScheduledTaskTrigger -Daily -At "07:10"
$gatilho.Repetition = (New-ScheduledTaskTrigger -Once -At "07:10" `
    -RepetitionInterval (New-TimeSpan -Hours 1) -RepetitionDuration (New-TimeSpan -Hours 13 -Minutes 1)).Repetition
Registrar "RelatorTempoReal" "`"$pasta\tempo_real.py`"" $gatilho (Novas-Configuracoes 9 0) "Relator: noticias em tempo real (7h-21h)"

Get-ScheduledTask -TaskName "Relator*" | ForEach-Object {
    $info = Get-ScheduledTaskInfo -TaskName $_.TaskName
    Write-Host ("{0,-24} {1,-8} proxima execucao: {2}" -f $_.TaskName, $_.State, $info.NextRunTime)
}
