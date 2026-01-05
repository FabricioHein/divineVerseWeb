@echo off
echo ========================================
echo   Deploy Firebase Functions - Stripe
echo ========================================
echo.

cd functions

echo [1/3] Verificando dependencias...
call npm install
if %errorlevel% neq 0 (
    echo ERRO: Falha ao instalar dependencias
    pause
    exit /b 1
)

echo.
echo [2/3] Fazendo deploy das Cloud Functions...
call firebase deploy --only functions
if %errorlevel% neq 0 (
    echo ERRO: Falha no deploy
    pause
    exit /b 1
)

echo.
echo [3/3] Deploy concluido com sucesso!
echo.
echo ========================================
echo   Proximos passos:
echo ========================================
echo 1. Crie produtos no Stripe Dashboard
echo 2. Configure o webhook (producao)
echo 3. Teste o paywall no frontend
echo.
echo Leia: STRIPE_BACKEND_SETUP.md
echo ========================================
echo.

cd ..
pause
