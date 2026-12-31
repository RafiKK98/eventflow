pipeline {
  agent any

  options {
    disableConcurrentBuilds()
    skipDefaultCheckout(true)
    timeout(time: 20, unit: 'MINUTES')
  }

  environment {
    CI = 'true'
    NEXT_TELEMETRY_DISABLED = '1'
    NODE_ENV = 'test'
    PNPM_HOME_LOCAL = "${WORKSPACE}_tools\\pnpm"
    PATH = "${WORKSPACE}_tools\\pnpm\\node_modules\\.bin;${env.PATH}"
  }

  stages {
    stage('Checkout') {
      steps {
        deleteDir()
        checkout scm
        powershell '''
          $ErrorActionPreference = 'Stop'
          Write-Host "HEAD:" (git rev-parse HEAD)
          Write-Host "core.autocrlf:" (git config --show-origin --get core.autocrlf)
          $eolConfig = git config --show-origin --get core.eol 2>$null
          if ($eolConfig) { Write-Host "core.eol:" $eolConfig } else { Write-Host "core.eol: (unset)" }
          Write-Host "gitattributes (.prettierrc):"
          git check-attr -a -- .prettierrc
          foreach ($f in @('.prettierrc', 'package.json', 'src/app/page.tsx')) {
            $bytes = [System.IO.File]::ReadAllBytes((Join-Path (Get-Location) $f))
            $crlf = 0; $lf = 0
            for ($i = 0; $i -lt $bytes.Length; $i++) {
              if ($bytes[$i] -eq 10) {
                if ($i -gt 0 -and $bytes[$i - 1] -eq 13) { $crlf++ } else { $lf++ }
              }
            }
            Write-Host "$f -> CRLF: $crlf, LF-only: $lf"
          }
        '''
      }
    }

    stage('Bootstrap pnpm') {
      steps {
        powershell '''
          $ErrorActionPreference = 'Stop'
          $pkgManager = (node -p "require('./package.json').packageManager").Trim()
          if (-not $pkgManager -or -not $pkgManager.StartsWith('pnpm@')) {
            throw "Expected packageManager in package.json to be pnpm@<version>, got: $pkgManager"
          }
          $expectedVersion = $pkgManager.Substring(5)
          $pnpmBin = Join-Path $env:PNPM_HOME_LOCAL 'node_modules\\.bin\\pnpm.cmd'
          $needsInstall = $true
          if (Test-Path $pnpmBin) {
            $currentVersion = (& $pnpmBin -v).Trim()
            if ($currentVersion -eq $expectedVersion) {
              $needsInstall = $false
              Write-Host "Using cached workspace-local pnpm $currentVersion"
            }
          }
          if ($needsInstall) {
            Write-Host "Bootstrapping $pkgManager into $env:PNPM_HOME_LOCAL"
            New-Item -ItemType Directory -Force -Path $env:PNPM_HOME_LOCAL | Out-Null
            npm.cmd install --prefix $env:PNPM_HOME_LOCAL --no-save $pkgManager
            if ($LASTEXITCODE -ne 0) {
              throw "Failed to bootstrap $pkgManager"
            }
          }
        '''
      }
    }

    stage('Toolchain Check') {
      steps {
        powershell '''
          $ErrorActionPreference = 'Stop'
          Write-Host "Node version:" (node -v)
          Write-Host "pnpm version:" (pnpm -v)
          Write-Host "Git version:" (git --version)
        '''
      }
    }

    stage('Install Dependencies') {
      steps {
        powershell '''
          $ErrorActionPreference = 'Stop'
          pnpm install --frozen-lockfile
        '''
      }
    }

    stage('Lint') {
      steps {
        powershell '''
          $ErrorActionPreference = 'Stop'
          pnpm lint
        '''
      }
    }

    stage('Format Check') {
      steps {
        powershell '''
          $ErrorActionPreference = 'Stop'
          pnpm format:check
        '''
      }
    }

    stage('TypeScript Check') {
      steps {
        powershell '''
          $ErrorActionPreference = 'Stop'
          pnpm typecheck
        '''
      }
    }

    stage('Unit & Component Tests') {
      steps {
        powershell '''
          $ErrorActionPreference = 'Stop'
          pnpm test:run
        '''
      }
    }

    stage('Database Migration Validation') {
      steps {
        powershell '''
          $ErrorActionPreference = 'Stop'
          # Always validate committed Drizzle schema & migration snapshots.
          # Use a safe placeholder URI only for offline consistency checking when
          # Jenkins database credentials are not yet bound to this job.
          if (-not $env:DATABASE_URL_UNPOOLED) {
            $env:DATABASE_URL_UNPOOLED = 'postgresql://ci:ci@127.0.0.1:5432/ci_check'
          }
          pnpm db:check
        '''
      }
    }

    stage('Production Build') {
      steps {
        powershell '''
          $ErrorActionPreference = 'Stop'
          pnpm build
        '''
      }
    }
  }

  post {
    always {
      powershell '''
        Write-Host "EventFlow CI build #${env:BUILD_NUMBER} finished with status: ${currentBuild.currentResult}"
      '''
    }
    failure {
      echo 'EventFlow CI failed. Inspect the stage logs above (secrets are never printed).'
    }
    success {
      echo 'EventFlow CI passed all M0 quality gates.'
    }
  }
}
