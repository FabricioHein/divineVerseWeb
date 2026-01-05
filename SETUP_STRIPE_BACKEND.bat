@echo off
echo ==========================================
echo   SETUP DE CHAVES DO STRIPE NO FIREBASE
echo ==========================================
echo.
echo Este script ajuda a configurar as chaves secretas no Firebase Functions.
echo Voce precisa estar logado (firebase login) e ter as chaves do Stripe Dashboard.
echo.
set /p SK="Cole sua Stripe Secret Key (sk_test_...): "
set /p WH="Cole seu Stripe Webhook Secret (whsec_...): "
echo.
echo Configurando...
echo.
call firebase functions:config:set stripe.secret="%SK%" stripe.webhook_secret="%WH%"
echo.
echo ==========================================
echo   DEPLOY DAS FUNCOES
echo ==========================================
echo.
echo Iniciando deploy...
call firebase deploy --only functions
echo.
echo Concluido! Verifique se nao houve erros acima.
pause
