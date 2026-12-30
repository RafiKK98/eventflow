pipeline {
  agent any

  options {
    disableConcurrentBuilds()
    timestamps()
    timeout(time: 20, unit: 'MINUTES')
  }

  environment {
    CI = 'true'
    NEXT_TELEMETRY_DISABLED = '1'
    NODE_ENV = 'test'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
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
