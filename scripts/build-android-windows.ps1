$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

function Stop-WithMessage([string]$Message) {
  Write-Host "`nERROR: $Message" -ForegroundColor Red
  Write-Host 'راجع ملف START-HERE-AR.md ثم اضغط Enter للخروج.'
  [void](Read-Host)
  exit 1
}

Write-Host '==============================================' -ForegroundColor Cyan
Write-Host ' Alesawy Aquaculture - Android APK Builder' -ForegroundColor Cyan
Write-Host '==============================================' -ForegroundColor Cyan

if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Stop-WithMessage 'لم يتم العثور على Node.js. ثبّت Node.js LTS ثم أعد تشغيل هذا الملف.' }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { Stop-WithMessage 'لم يتم العثور على npm. أعد تثبيت Node.js LTS.' }
if (-not (Get-Command java -ErrorAction SilentlyContinue)) { Stop-WithMessage 'لم يتم العثور على Java JDK 17. ثبّت JDK 17.' }

$Sdk = $env:ANDROID_SDK_ROOT
if (-not $Sdk) { $Sdk = $env:ANDROID_HOME }
if (-not $Sdk) {
  $DefaultSdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
  if (Test-Path $DefaultSdk) { $Sdk = $DefaultSdk }
}
if (-not $Sdk -or -not (Test-Path $Sdk)) { Stop-WithMessage 'لم يتم العثور على Android SDK. ثبّت Android Studio وافتح SDK Manager وثبّت Android SDK Platform وBuild Tools وPlatform Tools.' }
$env:ANDROID_SDK_ROOT = $Sdk
$env:ANDROID_HOME = $Sdk

Write-Host "`n[1/6] تثبيت مكتبات البرنامج..." -ForegroundColor Yellow
npm install --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'فشل تثبيت المكتبات. تحقق من الإنترنت ثم أعد المحاولة.' }

Write-Host "`n[2/6] تشغيل الاختبارات..." -ForegroundColor Yellow
npm test
if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'فشلت الاختبارات؛ أوقفنا إنشاء APK حتى لا نسلّم نسخة غير سليمة.' }

Write-Host "`n[3/6] تجهيز ملفات التطبيق..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'فشل بناء ملفات التطبيق.' }

if (-not (Test-Path (Join-Path $Root 'android'))) {
  Write-Host "`n[4/6] إنشاء مشروع Android لأول مرة..." -ForegroundColor Yellow
  npx cap add android
  if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'فشل إنشاء مشروع Android.' }
} else {
  Write-Host "`n[4/6] مشروع Android موجود بالفعل؛ تخطي الإنشاء." -ForegroundColor Green
}

Write-Host "`n[5/6] مزامنة التطبيق مع Android..." -ForegroundColor Yellow
npx cap sync android
if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'فشلت مزامنة ملفات التطبيق مع Android.' }

Write-Host "`n[6/6] إنشاء APK تجريبي..." -ForegroundColor Yellow
Push-Location (Join-Path $Root 'android')
try {
  & .\gradlew.bat assembleDebug
  if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'فشل Gradle في إنشاء APK. راجع رسالة الخطأ أعلاه.' }
} finally { Pop-Location }

$Apk = Join-Path $Root 'android\app\build\outputs\apk\debug\app-debug.apk'
if (-not (Test-Path $Apk)) { Stop-WithMessage 'انتهى البناء لكن لم يتم العثور على ملف APK في المسار المتوقع.' }
$Copy = Join-Path $Root 'Alesawy-Aquaculture-debug.apk'
Copy-Item $Apk $Copy -Force
Write-Host "`nتم إنشاء APK بنجاح:" -ForegroundColor Green
Write-Host $Copy -ForegroundColor Green
Write-Host 'هذه نسخة Debug للاختبار وليست نسخة متجر موقّعة.' -ForegroundColor Yellow
Start-Process explorer.exe "/select,`"$Copy`""
Write-Host "`nاضغط Enter للإغلاق."
[void](Read-Host)
