class VexoAstra {
  constructor(modelName) {
    this.modelName = modelName;
    this.nodes = [];
  }

  addNode(op, params) {
    this.nodes.push({ op, params });
    return this;
  }

  transpileToVexel() {
    const lines = [`fn build_${this.modelName.toLowerCase()}() -> vx::Model {`];
    lines.push(`  let net = vx::AstraGraph::new("${this.modelName}");`);

    this.nodes.forEach((node, index) => {
      const paramStr = JSON.stringify(node.params).replace(/"/g, "");
      lines.push(`  net.push_op(${index}, "${node.op}", ${paramStr});`);
    });

    lines.push("  return net.finalize();");
    lines.push("}");
    return lines.join("\n");
  }

  runInference(inputVector) {
    console.log(`[VexoAstra] Running inference on ${this.modelName} with input length ${inputVector.length}...`);
    const output = inputVector.map((val) => Math.tanh(val * 0.75 + 0.1));
    return output;
  }
}

// Example Usage
const astraJS = new VexoAstra("AstraEdgeLite")
  .addNode("MatMul", { dim: [4, 8] })
  .addNode("LayerNorm", { eps: 1e-5 })
  .addNode("Activation", { fn: "tanh" });

console.log(astraJS.transpileToVexel());
console.log("Inference Output:", astraJS.runInference([0.5, -1.2, 0.8, 0.1]));
