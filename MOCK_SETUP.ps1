# Temporary mock-data setup against your MongoDB Atlas cluster.
# Run AFTER you set the Atlas user password to the value stored in backend/.env (BC_DB_URI).
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root 'backend'
$envPath = Join-Path $backend '.env'
$enc = New-Object System.Text.UTF8Encoding($false)
$original = [IO.File]::ReadAllText($envPath)

try {
  Write-Host '1/4  Temporarily switching NODE_ENV to development (required by seed:dev)...'
  $dev = [regex]::Replace($original, '(?m)^NODE_ENV=.*$', 'NODE_ENV=development')
  [IO.File]::WriteAllText($envPath, $dev, $enc)

  Write-Host '2/4  Installing backend dependencies...'
  npm --prefix $backend install --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) { throw 'npm install failed' }

  Write-Host '3/4  Verifying MongoDB connection...'
  npm --prefix $backend run verify:db
  if ($LASTEXITCODE -ne 0) { throw 'Database connection failed' }

  Write-Host '4/4  Creating admin + seeding mock data...'
  npm --prefix $backend run setup
  if ($LASTEXITCODE -ne 0) { throw 'Admin setup failed' }
  npm --prefix $backend run seed:dev
  if ($LASTEXITCODE -ne 0) { throw 'Mock seed failed' }

  Write-Host ''
  Write-Host 'DONE. Mock data ready.'
  Write-Host 'Admin login : admin@example.com'
  Write-Host 'Customer    : dev-seed-customer@bookcars.ma'
  Write-Host 'Supplier    : dev-seed-supplier@bookcars.ma'
  Write-Host 'Password    : (value of SEED_DEV_PASSWORD / BC_ADMIN_PASSWORD in backend/.env)'
}
finally {
  [IO.File]::WriteAllText($envPath, $original, $enc)
  Write-Host 'NODE_ENV restored to production.'
}
