#include <stdio.h>

int main() {
    int ch, mem[256] = {0};
    
    // Scan and type any character until EOF
    while ((ch = getchar()) != EOF) {
        if (ch == '>') mem[0]++;      // Vexel mechanic: increment
        else if (ch == '.') putchar(mem[0]); // Vexel mechanic: print mem
        else putchar(ch);             // Echo any typed character
    }
    return 0;
}
