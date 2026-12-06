#include <iostream>
#include <fstream>
#include <sstream>
#include <vector>
#include <string>
#include <cctype>
#include <cstdlib>

enum class TokenType {
    LET, PRINT, IDENT, NUMBER, STRING, EQUALS, PLUS, SEMICOLON, END_OF_FILE
};

struct Token {
    TokenType type;
    std::string value;
};

class Lexer {
    std::string src;
    size_t pos = 0;

public:
    explicit Lexer(const std::string& source) : src(source) {}

    std::vector<Token> tokenize() {
        std::vector<Token> tokens;
        while (pos < src.size()) {
            if (std::isspace(src[pos])) {
                pos++;
                continue;
            }
            if (std::isalpha(src[pos])) {
                std::string word;
                while (pos < src.size() && (std::isalnum(src[pos]) || src[pos] == '_')) {
                    word += src[pos++];
                }
                if (word == "let") tokens.push_back({TokenType::LET, word});
                else if (word == "print") tokens.push_back({TokenType::PRINT, word});
                else tokens.push_back({TokenType::IDENT, word});
            } else if (std::isdigit(src[pos])) {
                std::string num;
                while (pos < src.size() && std::isdigit(src[pos])) {
                    num += src[pos++];
                }
                tokens.push_back({TokenType::NUMBER, num});
            } else if (src[pos] == '"') {
                pos++; // Skip opening quote
                std::string str;
                while (pos < src.size() && src[pos] != '"') {
                    str += src[pos++];
                }
                pos++; // Skip closing quote
                tokens.push_back({TokenType::STRING, str});
            } else {
                char c = src[pos++];
                if (c == '=') tokens.push_back({TokenType::EQUALS, "="});
                else if (c == '+') tokens.push_back({TokenType::PLUS, "+"});
                else if (c == ';') tokens.push_back({TokenType::SEMICOLON, ";"});
            }
        }
        tokens.push_back({TokenType::END_OF_FILE, ""});
        return tokens;
    }
};

class Compiler {
    std::vector<Token> tokens;
    size_t pos = 0;

    Token peek() { return tokens[pos]; }
    Token advance() { return tokens[pos++]; }

public:
    explicit Compiler(const std::vector<Token>& toks) : tokens(toks) {}

    std::string compileToCpp() {
        std::ostringstream cpp;
        cpp << "#include <iostream>\n#include <string>\n\nint main() {\n";

        while (peek().type != TokenType::END_OF_FILE) {
            if (peek().type == TokenType::LET) {
                advance(); // consume 'let'
                std::string varName = advance().value;
                advance(); // consume '='
                Token val = advance();
                cpp << "    auto " << varName << " = ";
                if (val.type == TokenType::STRING) cpp << "\"" << val.value << "\"";
                else cpp << val.value;

                while (peek().type == TokenType::PLUS) {
                    advance(); // consume '+'
                    Token nextVal = advance();
                    cpp << " + " << nextVal.value;
                }
                if (peek().type == TokenType::SEMICOLON) advance();
                cpp << ";\n";
            } else if (peek().type == TokenType::PRINT) {
                advance(); // consume 'print'
                Token val = advance();
                cpp << "    std::cout << ";
                if (val.type == TokenType::STRING) cpp << "\"" << val.value << "\"";
                else cpp << val.value;
                if (peek().type == TokenType::SEMICOLON) advance();
                cpp << " << std::endl;\n";
            } else {
                advance();
            }
        }

        cpp << "    return 0;\n}\n";
        return cpp.str();
    }
};

int main(int argc, char* argv[]) {
    if (argc < 2) {
        std::cerr << "Usage: vexelc <source.vxl>\n";
        return 1;
    }

    std::ifstream file(argv[1]);
    if (!file) {
        std::cerr << "Error: Could not open " << argv[1] << "\n";
        return 1;
    }

    std::stringstream buffer;
    buffer << file.rdbuf();

    Lexer lexer(buffer.str());
    Compiler compiler(lexer.tokenize());
    std::string generatedCpp = compiler.compileToCpp();

    std::ofstream out("output.cpp");
    out << generatedCpp;
    out.close();

    // Compile generated C++ into an executable
    int status = std::system("g++ output.cpp -o vexel_app");
    if (status == 0) {
        std::cout << "Compiled successfully to ./vexel_app\n";
    } else {
        std::cerr << "Backend compilation failed.\n";
    }

    return status;
}
