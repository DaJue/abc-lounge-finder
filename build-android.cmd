@echo off
setlocal
cd /d "%~dp0"
if not defined JAVA_HOME if exist "%ProgramFiles%\Android\Android Studio\jbr\bin\java.exe" set "JAVA_HOME=%ProgramFiles%\Android\Android Studio\jbr"
if not defined ANDROID_HOME if exist "%LOCALAPPDATA%\Android\Sdk" set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
if not defined JAVA_HOME (
  echo Android build requires JDK 21. Install Android Studio or set JAVA_HOME.
  pause
  exit /b 1
)
if not defined ANDROID_HOME (
  echo Install Android SDK Platform 36 and Build Tools in Android Studio SDK Manager.
  pause
  exit /b 1
)
set "PATH=%JAVA_HOME%\bin;%PATH%"
node scripts\build-mobile.mjs
if errorlevel 1 exit /b 1
node node_modules\@capacitor\cli\bin\capacitor sync android
if errorlevel 1 exit /b 1
cd android
call gradlew.bat assembleDebug
if errorlevel 1 exit /b 1
cd ..
if not exist mobile-output mkdir mobile-output
copy /y android\app\build\outputs\apk\debug\app-debug.apk mobile-output\abc-lounge-debug.apk
echo APK: mobile-output\abc-lounge-debug.apk
pause
