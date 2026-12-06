#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

#define MAX_ENTRIES 64
#define MAX_LEN 128

typedef struct {
    char section[MAX_LEN];
    char key[MAX_LEN];
    char value[MAX_LEN];
} VexEntry;

typedef struct {
    VexEntry entries[MAX_ENTRIES];
    size_t count;
} VexData;

static void trim(char *str) {
    char *start = str;
    while (isspace((unsigned char)*start)) start++;
    memmove(str, start, strlen(start) + 1);

    size_t len = strlen(str);
    while (len > 0 && isspace((unsigned char)str[len - 1])) {
        str[--len] = '\0';
    }
}

void vexdata_parse(VexData *vd, const char *source) {
    vd->count = 0;
    char current_section[MAX_LEN] = "global";
    char buffer[2048];
    strncpy(buffer, source, sizeof(buffer) - 1);
    buffer[sizeof(buffer) - 1] = '\0';

    char *line = strtok(buffer, "\n");
    while (line && vd->count < MAX_ENTRIES) {
        char *comment = strchr(line, '#');
        if (comment) *comment = '\0';

        int indent = 0;
        while (line[indent] == ' ') indent++;

        trim(line);
        size_t len = strlen(line);
        if (len == 0) {
            line = strtok(NULL, "\n");
            continue;
        }

        if (indent == 0 && line[len - 1] == ':') {
            line[len - 1] = '\0';
            strncpy(current_section, line, MAX_LEN - 1);
        } else {
            char *eq = strchr(line, '=');
            if (eq) {
                *eq = '\0';
                char *k = line;
                char *v = eq + 1;
                trim(k);
                trim(v);

                if (indent == 0) strcpy(current_section, "global");

                VexEntry *entry = &vd->entries[vd->count++];
                strncpy(entry->section, current_section, MAX_LEN - 1);
                strncpy(entry->key, k, MAX_LEN - 1);
                strncpy(entry->value, v, MAX_LEN - 1);
            }
        }
        line = strtok(NULL, "\n");
    }
}

const char *vexdata_get(const VexData *vd, const char *section, const char *key) {
    for (size_t i = 0; i < vd->count; i++) {
        if (strcmp(vd->entries[i].section, section) == 0 &&
            strcmp(vd->entries[i].key, key) == 0) {
            return vd->entries[i].value;
        }
    }
    return NULL;
}

int main(void) {
    const char *sample =
        "title = \"Vexel Engine\"\n"
        "window:\n"
        "    width = 1280\n"
        "    height = 720\n"
        "    fullscreen = false\n";

    VexData vd;
    vexdata_parse(&vd, sample);

    printf("title: %s\n", vexdata_get(&vd, "global", "title"));
    printf("window.width: %s\n", vexdata_get(&vd, "window", "width"));
    printf("window.fullscreen: %s\n", vexdata_get(&vd, "window", "fullscreen"));
    return 0;
}
