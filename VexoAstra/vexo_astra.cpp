#include <iostream>
#include <vector>
#include <string>
#include <sstream>

struct AstraLayer {
    std::string name;
    std::string op_type;
    int input_dim;
    int output_dim;
};

class VexoAstraEngine {
private:
    std::string model_name;
    std::vector<AstraLayer> architecture;

public:
    explicit VexoAstraEngine(std::string name) : model_name(std::move(name)) {}

    void addLayer(const std::string& name, const std::string& op_type, int in_dim, int out_dim) {
        architecture.push_back({name, op_type, in_dim, out_dim});
    }

    std::string generateVexelScript() const {
        std::ostringstream vx;
        vx << "// Native VexoAstra C++ -> Vexel (.vx) Target\n";
        vx << "model " << model_name << " {\n";
        for (const auto& layer : architecture) {
            vx << "    node " << layer.name << " : vx." << layer.op_type
               << "<" << layer.input_dim << ", " << layer.output_dim << ">;\n";
        }
        vx << "}\n";
        return vx.str();
    }

    void executeRuntime() const {
        std::cout << "[VexoAstra C++ Runtime] Allocating Vexel tensors for " 
                  << model_name << " (" << architecture.size() << " layers)...\n";
        std::cout << "[VexoAstra C++ Runtime] Execution complete. Status: OK\n";
    }
};

int main() {
    VexoAstraEngine engine("AstraCore_RT");
    engine.addLayer("input_proj", "Dense", 1024, 512);
    engine.addLayer("hidden_norm", "RMSNorm", 512, 512);
    engine.addLayer("classifier", "Dense", 512, 64);

    std::cout << engine.generateVexelScript() << "\n";
    engine.executeRuntime();

    return 0;
}
