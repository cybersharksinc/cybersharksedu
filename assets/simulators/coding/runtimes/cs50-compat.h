#ifndef CYBERSHARKS_CS50_COMPAT_H
#define CYBERSHARKS_CS50_COMPAT_H
/* Educational WebAssembly compatibility for a subset of CS50's input API.
   Not the official CS50 library. Use the official library in Codespaces. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdarg.h>
#include <errno.h>
#include <limits.h>
#include <ctype.h>

typedef char *string;
static inline void cs50_prompt(const char *fmt, va_list args) {
    if (fmt) { vprintf(fmt, args); fflush(stdout); }
}
static inline string get_string(const char *fmt, ...) {
    va_list args;
    va_start(args, fmt);
    cs50_prompt(fmt, args);
    va_end(args);
    size_t capacity = 128, length = 0;
    char *text = malloc(capacity);
    if (!text) return NULL;
    int ch;
    while ((ch = getchar()) != EOF && ch != '\n') {
        if (length + 1 >= capacity) {
            size_t next = capacity * 2;
            char *grown = realloc(text, next);
            if (!grown) { free(text); return NULL; }
            text = grown; capacity = next;
        }
        text[length++] = (char) ch;
    }
    if (ch == EOF && length == 0) { free(text); return NULL; }
    if (length && text[length-1] == '\r') length--;
    text[length] = '\0';
    return text;
}
static inline int get_int(const char *fmt, ...) {
    for (;;) {
        va_list args;
        va_start(args, fmt);
        cs50_prompt(fmt, args);
        va_end(args);
        string line = get_string(NULL);
        if (!line) return 0; /* End-of-input: avoid an infinite prompt loop. */
        char *end;
        errno = 0;
        long value = strtol(line, &end, 10);
        while (isspace((unsigned char)*end)) end++;
        int valid = end != line && *end == '\0' && errno != ERANGE && value >= INT_MIN && value <= INT_MAX;
        free(line);
        if (valid) return (int)value;
        puts("Retry");
    }
}
static inline long get_long(const char *fmt, ...) {
    for (;;) {
        va_list args; va_start(args, fmt); cs50_prompt(fmt, args); va_end(args);
        string line = get_string(NULL); if (!line) return 0;
        char *end; errno = 0; long v = strtol(line, &end, 10);
        while (isspace((unsigned char)*end)) end++;
        int ok = end != line && *end == '\0' && errno != ERANGE;
        free(line); if (ok) return v; puts("Retry");
    }
}
static inline double get_double(const char *fmt, ...) {
    for (;;) {
        va_list args; va_start(args, fmt); cs50_prompt(fmt, args); va_end(args);
        string line = get_string(NULL); if (!line) return 0;
        char *end; errno = 0; double v = strtod(line, &end);
        while (isspace((unsigned char)*end)) end++;
        int ok = end != line && *end == '\0' && errno != ERANGE;
        free(line); if (ok) return v; puts("Retry");
    }
}
static inline float get_float(const char *fmt, ...) {
    return (float)get_double(fmt);
}
static inline char get_char(const char *fmt, ...) {
    for (;;) {
        va_list args; va_start(args, fmt); cs50_prompt(fmt, args); va_end(args);
        string line = get_string(NULL); if (!line) return '\0';
        int ok = strlen(line) == 1;
        char c = line[0]; free(line); if (ok) return c; puts("Retry");
    }
}
#endif
