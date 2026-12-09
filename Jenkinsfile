pipeline {
    agent any
    tools { nodejs 'Node22' }
    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
        buildDiscarder(logRotator(numToKeepStr: '30'))
        timeout(time: 60, unit: 'MINUTES')
    }
    parameters {
        string(name: 'QA_URL', defaultValue: 'http://localhost:4200', description: 'URL local de la aplicacion QA en el agente Windows')
        booleanParam(name: 'FULL_QA', defaultValue: false, description: 'Activar solamente si la instancia tiene base QA exclusiva y datos ficticios')
        booleanParam(name: 'RUN_AI', defaultValue: false, description: 'Ejecutar prueba real de Ollama (requiere FULL_QA)')
    }
    environment {
        CI = 'true'
        PLAYWRIGHT_BROWSERS_PATH = 'C:\\ProgramData\\Jenkins\\playwright-browsers'
    }
    stages {
        stage('Descargar pruebas externas') {
            steps {
                deleteDir()
                checkout scm
            }
        }
        stage('Instalar dependencias') {
            steps {
                bat 'node -v'
                bat 'npm ci'
                bat 'npx playwright --version'
            }
        }

        stage('Preparar navegador Chromium') {
            steps {
                timeout(time: 10, unit: 'MINUTES') {
                    bat 'npx playwright install --only-shell chromium'
                }
            }
        }
        stage('Caja negra - navegador') {
            steps {
                script {
                    withEnv(["QA_URL=${params.QA_URL}", "QA_RUN_AI=${params.RUN_AI ? 'SI' : 'NO'}"]) {
                        if (params.FULL_QA) {
                            withCredentials([usernamePassword(credentialsId: 'fisiolife-qa-login', usernameVariable: 'QA_EMAIL', passwordVariable: 'QA_PASSWORD')]) {
                                withEnv(['QA_CONFIRM_TEST_DB=SI']) {
                                    bat 'npm test'
                                }
                            }
                        } else {
                            withEnv(['QA_CONFIRM_TEST_DB=NO']) {
                                bat 'npm run test:public'
                            }
                        }
                    }
                }
            }
        }
    }
    post {
        always {
            script {
                if (fileExists('test-results/junit.xml')) {
                    junit testResults: 'test-results/junit.xml'
                }

                if (fileExists('playwright-report/index.html')) {
                    publishHTML(target: [
                        reportDir: 'playwright-report',
                        reportFiles: 'index.html',
                        reportName: 'Reporte QA - FisioLife',
                        keepAll: true,
                        alwaysLinkToLastBuild: true,
                        allowMissing: false
                    ])
                }
            }

            archiveArtifacts(
                artifacts: 'test-results/**,playwright-report/**',
                allowEmptyArchive: true
            )
        }
    }
}
