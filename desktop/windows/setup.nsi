; SPDX-FileCopyrightText: 2026 ceniLuis1790
; SPDX-License-Identifier: MIT

Target amd64-unicode
Unicode true
RequestExecutionLevel user
ManifestDPIAware true
ManifestSupportedOS Win10
SetCompressor /SOLID lzma
SetCompressorDictSize 32
SetDateSave off
CRCCheck force
Name "EmpireAbat Core Desktop"
BrandingText "EmpireAbat Core Desktop   ·   ${VERSION}"
VIProductVersion "${NUMERIC}"
VIAddVersionKey "ProductName" "EmpireAbat Core Desktop"
VIAddVersionKey "CompanyName" "ceniLuis1790"
VIAddVersionKey "LegalCopyright" "Copyright (c) 2026 ceniLuis1790"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
OutFile "${OUTPUT}"

!ifdef PORTABLE
  !include "FileFunc.nsh"
  VIAddVersionKey "FileDescription" "EmpireAbat Core Desktop · Portable"
  Icon "brand.ico"
  SilentInstall silent
  AutoCloseWindow true
  Section
    InitPluginsDir
    StrCpy $INSTDIR "$PLUGINSDIR\app"
    ClearErrors
    !include "install-files.nsh"
    IfErrors failed
    SetOutPath "$TEMP"
    ${GetParameters} $0
    StrCmp $0 "/CHECK" check
    ExecWait '"$INSTDIR\EmpireAbat.exe"' $1
    Goto result
  check:
    ExecWait '"$INSTDIR\EmpireAbat.exe" --check' $1
  result:
    IfErrors failed
    SetErrorLevel $1
    Goto finish
  failed:
    SetErrorLevel 1
  finish:
  SectionEnd
!else
  !include "MUI2.nsh"
  !define MUI_ICON "brand.ico"
  !define MUI_UNICON "brand.ico"
  !define MUI_WELCOMEPAGE_TITLE "$(Welcome)"
  !define MUI_WELCOMEPAGE_TEXT "$(Description)"
  !define MUI_FINISHPAGE_TEXT "$(Finished)"
  !define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\EmpireAbatCoreDesktop"
  !define FOLDER "$LOCALAPPDATA\Programs\EmpireAbat Core Desktop"
  !define SHORTCUT "$SMPROGRAMS\EmpireAbat Core Desktop.lnk"
  VIAddVersionKey "FileDescription" "EmpireAbat Core Desktop · Setup"
  InstallDir "${FOLDER}"
  !insertmacro MUI_PAGE_WELCOME
  !insertmacro MUI_PAGE_INSTFILES
  !insertmacro MUI_PAGE_FINISH
  !insertmacro MUI_UNPAGE_CONFIRM
  !insertmacro MUI_UNPAGE_INSTFILES
  !insertmacro MUI_LANGUAGE "English"
  !insertmacro MUI_LANGUAGE "Russian"

  LangString Welcome ${LANG_ENGLISH} "EmpireAbat Core Desktop"
  LangString Welcome ${LANG_RUSSIAN} "EmpireAbat Core Desktop"
  LangString Description ${LANG_ENGLISH} "This preview installs three offline sample activities for your account.$\r$\n$\r$\nA local copy of Node.js is included. The app opens in your default browser. Use Save and exit to stop the lesson server.$\r$\n$\r$\nYour notes and lessons stay in your Windows profile after uninstalling."
  LangString Description ${LANG_RUSSIAN} "Установите три демонстрационных занятия для своей учётной записи.$\r$\n$\r$\nNode.js входит в комплект. Уроки открываются в браузере по умолчанию. В конце нажмите «Сохранить и выйти».$\r$\n$\r$\nПосле удаления программы заметки и занятия останутся в вашем профиле Windows."
  LangString Finished ${LANG_ENGLISH} "Open EmpireAbat Core Desktop from the Start menu.$\r$\n$\r$\nThe app works offline. See START.txt in the installation folder for backup and uninstall instructions."
  LangString Finished ${LANG_RUSSIAN} "Откройте EmpireAbat Core Desktop в меню «Пуск».$\r$\n$\r$\nДля занятий интернет не нужен. Справка по резервным копиям и удалению находится в файле START.txt в папке установки."
  LangString Exists ${LANG_ENGLISH} "An installation folder or shortcut already exists. Back up your work, uninstall the earlier copy and check any remaining files."
  LangString Exists ${LANG_RUSSIAN} "Папка или ярлык уже существует. Сохраните резервную копию, удалите прежнюю программу и проверьте оставшиеся файлы."
  LangString Running ${LANG_ENGLISH} "Use Save and exit in the lesson tab. Then try again."
  LangString Running ${LANG_RUSSIAN} "Нажмите «Сохранить и выйти» во вкладке занятия. Затем попробуйте снова."

  !macro RequireClosed
    System::Call 'kernel32::OpenMutexW(i 0x00100000, i 0, w "Local\EmpireAbatCoreDesktop-v1") p.r0'
    StrCmp $0 0 noSession
    System::Call 'kernel32::CloseHandle(p r0)'
    MessageBox MB_ICONEXCLAMATION|MB_OK "$(Running)" /SD IDOK
    SetErrorLevel 3
    Abort
  noSession:
  !macroend

  Function .onInit
    SetShellVarContext current
    SetRegView 64
    StrCpy $INSTDIR "${FOLDER}"
    !insertmacro RequireClosed
  FunctionEnd

  Section "Desktop"
    SetShellVarContext current
    SetRegView 64
    StrCpy $INSTDIR "${FOLDER}"
    IfFileExists "$INSTDIR\." exists
    IfFileExists "${SHORTCUT}" exists
    ReadRegStr $0 HKCU "${REGKEY}" "UninstallString"
    StrCmp $0 "" +2
    Goto exists
    ClearErrors
    !include "install-files.nsh"
    IfErrors failed
    WriteUninstaller "$INSTDIR\Uninstall.exe"
    SetOutPath "$INSTDIR"
    CreateShortCut "${SHORTCUT}" "$INSTDIR\EmpireAbat.exe"
    WriteRegStr HKCU "${REGKEY}" "DisplayName" "EmpireAbat Core Desktop"
    WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "${VERSION}"
    WriteRegStr HKCU "${REGKEY}" "Publisher" "ceniLuis1790"
    WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\EmpireAbat.exe"
    WriteRegStr HKCU "${REGKEY}" "InstallLocation" "$INSTDIR"
    WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
    WriteRegDWORD HKCU "${REGKEY}" "NoModify" 1
    WriteRegDWORD HKCU "${REGKEY}" "NoRepair" 1
    IfErrors failed
    Goto finish
  exists:
    MessageBox MB_ICONEXCLAMATION|MB_OK "$(Exists)" /SD IDOK
    SetErrorLevel 2
    Abort
  failed:
    SetErrorLevel 1
    Abort
  finish:
  SectionEnd

  Function un.onInit
    SetShellVarContext current
    SetRegView 64
    StrCmp $INSTDIR "${FOLDER}" +3
    SetErrorLevel 2
    Abort
    !insertmacro RequireClosed
  FunctionEnd

  Section "Uninstall"
    SetShellVarContext current
    SetRegView 64
    SetOutPath "$TEMP"
    !include "delete-files.nsh"
    Delete "$INSTDIR\Uninstall.exe"
    Delete "${SHORTCUT}"
    DeleteRegKey HKCU "${REGKEY}"
    RMDir "$INSTDIR"
  SectionEnd
!endif
