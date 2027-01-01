// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

// Standalone per-user launcher. No command interpreter or external node on PATH.
#define _WIN32_WINNT 0x0A00
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <shellapi.h>
#include <strsafe.h>
#include <string.h>
#include <wchar.h>

#define COUNT(a) (sizeof(a) / sizeof((a)[0]))
static const wchar_t title[] = L"EmpireAbat Core Desktop";
static wchar_t folder[32768], node[32768], environment[32768];

// Only the standard OS/profile paths reach the runtime. In particular NODE_OPTIONS,
// NODE_PATH and arbitrary secrets in the invoking process are never inherited.
static BOOL child_environment(void) {
    const wchar_t *names[] = {L"LOCALAPPDATA", L"SystemRoot", L"TEMP", L"TMP", L"USERPROFILE"};
    size_t pos = 0;
    for (size_t i = 0; i < COUNT(names); ++i) {
        size_t left = COUNT(environment) - pos;
        if (FAILED(StringCchPrintfW(environment + pos, left, L"%ls=", names[i]))) return FALSE;
        size_t start = pos + wcslen(names[i]) + 1;
        if (start + 2 >= COUNT(environment)) return FALSE;
        DWORD room = (DWORD)(COUNT(environment) - start - 1);
        DWORD len = GetEnvironmentVariableW(names[i], environment + start, room);
        if (!len && i > 1) continue;
        if (!len || len >= room) return FALSE;
        if (i == 0) {
            const wchar_t *base = environment + start;
            if (len < 3 || base[1] != L':' || base[2] != L'\\') return FALSE;
            wchar_t root[] = {base[0], L':', L'\\', 0};
            UINT drive = GetDriveTypeW(root);
            if (drive != DRIVE_FIXED && drive != DRIVE_REMOVABLE && drive != DRIVE_RAMDISK) return FALSE;
        }
        pos = start + len + 1;
    }
    environment[pos] = 0;
    return TRUE;
}

static BOOL launcher_directory(void) {
    DWORD n = GetModuleFileNameW(NULL, folder, COUNT(folder));
    if (n == 0 || n >= COUNT(folder)) return FALSE;
    wchar_t *last = wcsrchr(folder, L'\\');
    if (!last || folder[1] != L':') return FALSE;
    last[1] = 0;
    wchar_t root[] = {folder[0], L':', L'\\', 0};
    UINT drive = GetDriveTypeW(root);
    if (drive != DRIVE_FIXED && drive != DRIVE_REMOVABLE && drive != DRIVE_RAMDISK) return FALSE;
    return SUCCEEDED(StringCchPrintfW(node, COUNT(node), L"%lsruntime\\node.exe", folder));
}

static BOOL read_line(HANDLE stream, char *line, DWORD capacity) {
    ULONGLONG deadline = GetTickCount64() + 45000;
    DWORD length = 0;
    while (GetTickCount64() < deadline && length + 1 < capacity) {
        DWORD available, used;
        if (!PeekNamedPipe(stream, NULL, 0, NULL, &available, NULL)) return FALSE;
        if (available == 0) {
            Sleep(25);
            continue;
        }
        char c;
        if (!ReadFile(stream, &c, 1, &used, NULL) || used != 1) return FALSE;
        if (c == '\n') {
            line[length] = 0;
            return TRUE;
        }
        if (c == '\r') continue;
        if ((unsigned char)c < 33 || (unsigned char)c > 126) return FALSE;
        line[length++] = c;
    }
    return FALSE;
}

static BOOL local_link(const char *text) {
    const char prefix[] = "http://127.0.0.1:";
    if (strncmp(text, prefix, sizeof(prefix) - 1) != 0) return FALSE;
    const char *p = text + sizeof(prefix) - 1;
    unsigned int port = 0;
    if (*p == '0') return FALSE;
    while (*p >= '0' && *p <= '9') {
        port = port * 10 + (unsigned int)(*p++ - '0');
        if (port > 65535) return FALSE;
    }
    if (!port || strncmp(p, "/#", 2) != 0) return FALSE;
    p += 2;
    return strlen(p) == 64 && strspn(p, "0123456789abcdef") == 64;
}

static int launch(BOOL test, BOOL check) {
    int result = 1;
    HANDLE read_end = NULL, write_end = NULL, job = NULL, sink = INVALID_HANDLE_VALUE;
    SECURITY_ATTRIBUTES sa = {sizeof(sa), NULL, TRUE};
    JOBOBJECT_EXTENDED_LIMIT_INFORMATION limits = {0};
    STARTUPINFOW si = {0};
    PROCESS_INFORMATION pi = {0};
    wchar_t command[] = L"node.exe --no-addons --disable-proto=throw desktop\\start.js --check";
    char line[128] = {0};

    if (!launcher_directory() || !child_environment()) goto done;
    if (!check) *wcsstr(command, L" --check") = 0;
    if (!CreatePipe(&read_end, &write_end, &sa, 0)) goto done;
    if (!SetHandleInformation(read_end, HANDLE_FLAG_INHERIT, 0)) goto done;
    sink = CreateFileW(L"NUL", GENERIC_READ | GENERIC_WRITE, FILE_SHARE_READ | FILE_SHARE_WRITE,
        &sa, OPEN_EXISTING, FILE_ATTRIBUTE_NORMAL, NULL);
    if (sink == INVALID_HANDLE_VALUE) goto done;
    job = CreateJobObjectW(NULL, NULL);
    limits.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
    if (!job || !SetInformationJobObject(job, JobObjectExtendedLimitInformation, &limits, sizeof(limits))) goto done;

    si.cb = sizeof(si);
    si.dwFlags = STARTF_USESTDHANDLES;
    si.hStdOutput = write_end;
    si.hStdError = si.hStdInput = sink;
    if (!CreateProcessW(node, command, NULL, NULL, TRUE,
        CREATE_NO_WINDOW | CREATE_SUSPENDED | CREATE_UNICODE_ENVIRONMENT,
        environment, folder, &si, &pi)) goto done;
    CloseHandle(write_end);
    write_end = NULL;
    if (!AssignProcessToJobObject(job, pi.hProcess)) {
        TerminateProcess(pi.hProcess, 1);
        goto done;
    }
    if (ResumeThread(pi.hThread) == (DWORD)-1 || !read_line(read_end, line, sizeof(line))) goto done;
    if (check) {
        if (strcmp(line, "READY") != 0) goto done;
    } else {
        if (!local_link(line)) goto done;
        if (test) {
            // The Windows integration test controls a private pipe. Never log the link.
            HANDLE out = GetStdHandle(STD_OUTPUT_HANDLE);
            DWORD written;
            if (GetFileType(out) != FILE_TYPE_PIPE) goto done;
            size_t len = strlen(line);
            line[len++] = '\n';
            if (!WriteFile(out, line, (DWORD)len, &written, NULL) || written != len) goto done;
        } else {
            wchar_t url[128];
            if (!MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, line, -1, url, COUNT(url))) goto done;
            INT_PTR status = (INT_PTR)ShellExecuteW(NULL, L"open", url, NULL, NULL, SW_SHOWNORMAL);
            SecureZeroMemory(url, sizeof(url));
            if (status <= 32) goto done;
        }
    }
    SecureZeroMemory(line, sizeof(line));
    DWORD code;
    if (WaitForSingleObject(pi.hProcess, INFINITE) == WAIT_OBJECT_0 &&
        GetExitCodeProcess(pi.hProcess, &code) && code == 0) result = 0;
done:
    if (job) CloseHandle(job);
    if (pi.hThread) CloseHandle(pi.hThread);
    if (pi.hProcess) CloseHandle(pi.hProcess);
    if (sink != INVALID_HANDLE_VALUE) CloseHandle(sink);
    if (read_end) CloseHandle(read_end);
    if (write_end) CloseHandle(write_end);
    SecureZeroMemory(environment, sizeof(environment));
    return result;
}

int WINAPI wWinMain(HINSTANCE instance, HINSTANCE previous, LPWSTR arguments, int show) {
    (void)instance;
    (void)previous;
    (void)show;
    SetDllDirectoryW(L"");
    const BOOL test = wcscmp(arguments, L"--test") == 0;
    const BOOL check = wcscmp(arguments, L"--check") == 0;
    if (*arguments && !test && !check) return 2;
    HANDLE mutex = CreateMutexW(NULL, FALSE, L"Local\\EmpireAbatCoreDesktop-v1");
    int status = (!mutex || GetLastError() == ERROR_ALREADY_EXISTS) ? 3 : launch(test, check);
    if (mutex) CloseHandle(mutex);
    if (status && !test && !check) {
        MessageBoxW(NULL,
            L"Close other Desktop sessions. Check the files, local profile and default browser.\n\n"
            L"Закройте другие окна Desktop. Проверьте файлы, локальный профиль и браузер по умолчанию.",
            title, MB_ICONWARNING | MB_OK);
    }
    return status;
}
