<#
  batch-test-summary.ps1 · 批量测试结果汇总示例
  输入: tests.json（[{"id":"...","name":"...","status":"passed|failed","ms":123}]）
  输出: 批汇总表 + 逐项关闭标记（close-marks/ 目录），失败项生成 retry 数据
  退出码: 存在失败 = 1（供流水线门禁消费）
#>
param(
  [string]$TestsJson = "tests.json"
)

if (-not (Test-Path $TestsJson)) { Write-Error "缺少 $TestsJson"; exit 2 }

$tests = Get-Content $TestsJson -Raw | ConvertFrom-Json
$passed = @($tests | Where-Object status -eq 'passed')
$fail   = @($tests | Where-Object status -eq 'failed')

Write-Host "=== 批汇总表 ==="
$tests | Format-Table id, name, status, ms -AutoSize
Write-Host "总数=$($tests.Count) 通过=$($passed.Count) 失败=$($fail.Count)"

# 每个测试通过后单独关闭：生成 close 标记（供关闭方消费，单测单关）
$marks = Join-Path $PWD 'close-marks'
New-Item -ItemType Directory -Force -Path $marks | Out-Null
foreach ($t in $passed) {
  $file = Join-Path $marks ("$($t.id).close.json")
  @{ id = $t.id; name = $t.name; action = 'close'; ts = (Get-Date).ToString('o') } |
    ConvertTo-Json | Set-Content $file -Encoding UTF8
}
foreach ($t in $fail) {
  $file = Join-Path $marks ("$($t.id).retry.json")
  @{ id = $t.id; name = $t.name; action = 'retry'; ts = (Get-Date).ToString('o') } |
    ConvertTo-Json | Set-Content $file -Encoding UTF8
}

Write-Host "关闭标记已写入: $marks (失败项为 retry 标记，阻塞自身不阻塞批内其他)"
if ($fail.Count -gt 0) { exit 1 } else { exit 0 }
