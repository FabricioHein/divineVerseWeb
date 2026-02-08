@echo off
REM ========================================
REM Deploy Firebase Functions - IAP System
REM ========================================

echo.
echo ========================================
echo   DEPLOY FIREBASE FUNCTIONS - IAP
echo ========================================
echo.

REM Verifica se o .env.local existe
if not exist ".env.local" (
    echo [ERROR] .env.local nao encontrado!
    echo Por favor, copie .env.example para .env.local e configure as variaveis.
    pause
    exit /b 1
)

echo [1/5] Verificando dependencias do backend...
cd functions

if not exist "node_modules" (
    echo [INFO] Instalando dependencias...
    call npm install
    if errorlevel 1 (
        echo [ERROR] Falha ao instalar dependencias!
        pause
        exit /b 1
    )
) else (
    echo [OK] Dependencias ja instaladas
)

echo.
echo [2/5] Copiando variaveis de ambiente...
copy /Y ..\.env.local .env
if errorlevel 1 (
    echo [ERROR] Falha ao copiar .env.local!
    pause
    exit /b 1
)
echo [OK] .env copiado

echo.
echo [3/5] Compilando TypeScript...
call npm run build
if errorlevel 1 (
    echo [ERROR] Falha na compilacao!
    pause
    exit /b 1
)
echo [OK] Compilacao concluida

cd ..

echo.
echo [4/5] Verificando autenticacao Firebase...
call firebase login:list
if errorlevel 1 (
    echo [WARNING] Nao autenticado. Fazendo login...
    call firebase login
)

echo.
echo [5/5] Deployando Cloud Functions...
call firebase deploy --only functions

if errorlevel 1 (
    echo.
    echo [ERROR] Deploy falhou!
    echo Verifique:
    echo   - Autenticacao Firebase
    echo   - Configuracao do firebase.json
    echo   - Logs de erro acima
    pause
    exit /b 1
)

echo.
echo ========================================
echo   DEPLOY CONCLUIDO COM SUCESSO!
echo ========================================
echo.
echo Funcoes deployadas:
echo   - validatePurchase
echo   - googlePlayWebhook
echo   - appleWebhook
echo.
echo Proximos passos:
echo   1. Configure os webhooks no Google Play Console
echo   2. Configure os webhooks no App Store Connect
echo   3. Teste em sandbox
echo.
pause
