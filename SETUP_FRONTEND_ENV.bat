@echo off
echo ==========================================
echo   SETUP DE VARIAVEIS DE AMBIENTE (FRONTEND)
echo ==========================================
echo.
echo Este script ajudara a criar o arquivo .env.local com as chaves do Stripe.
echo Voce pode obter essas chaves no seu Dashboard do Stripe (developers).
echo.

set /p PK="Cole sua Stripe Public Key (pk_test_...): "
set /p M_ID="Cole o ID do Preco Mensal (price_...): "
set /p A_ID="Cole o ID do Preco Anual (price_...): "
set /p PORTAL="Cole a URL do Portal de Cliente (opcional - deixe vazio se nao tiver): "

echo.
echo Salvando em .env.local...

echo VITE_STRIPE_PUBLIC_KEY=%PK% >> .env.local
echo VITE_STRIPE_PRICE_MONTHLY=%M_ID% >> .env.local
echo VITE_STRIPE_PRICE_ANNUAL=%A_ID% >> .env.local
if not "%PORTAL%"=="" echo VITE_STRIPE_PORTAL_URL=%PORTAL% >> .env.local

echo.
echo ==========================================
echo   CONCLUIDO!
echo ==========================================
echo.
echo IMPORTANTE: Reinicie o servidor de desenvolvimento para aplicar as mudancas:
echo 1. Pare o terminal onde esta rodando 'npm run dev' (Ctrl+C)
echo 2. Rode 'npm run dev' novamente.
echo.
pause
