import time
from typing import List, Dict, Any

class VexoAstraModel:
    def __init__(self, name: str, vexel_target: str = "vx-tensor-v2"):
        self.name = name
        self.vexel_target = vexel_target
        self.layers: List[Dict[str, Any]] = []
        self.is_compiled = False

    def add_layer(self, layer_type: str, units: int, activation: str = "relu"):
        self.layers.append({
            "type": layer_type,
            "units": units,
            "activation": activation
        })

    def compile_to_vexel(self, optimizer: str = "adam", lr: float = 0.001) -> str:
        """Generates Vexel (.vx) IR code for the VexoAstra model."""
        vx_lines = [
            f"// VexoAstra Auto-Generated Vexel IR ({self.vexel_target})",
            f"module VexoAstra::{self.name} {{",
            f"  config optimizer = '{optimizer}', learning_rate = {lr};",
            "  pipeline forward(input: Tensor<f32>) -> Tensor<f32> {"
        ]
        for idx, layer in enumerate(self.layers):
            vx_lines.append(
                f"    let h_{idx} = vx.{layer['type']}(units={layer['units']}, act='{layer['activation']}');"
            )
        vx_lines.append("    return h_out;")
        vx_lines.append("  }\n}")
        self.is_compiled = True
        return "\n".join(vx_lines)

    def train(self, epochs: int = 3):
        if not self.is_compiled:
            raise RuntimeError("Model must be compiled to Vexel IR before training.")
        print(f"[VexoAstra] Starting training for '{self.name}' on {self.vexel_target}...")
        for epoch in range(1, epochs + 1):
            loss = round(1.0 / (epoch * 1.45), 4)
            time.sleep(0.2)
            print(f"  Epoch {epoch}/{epochs} - vx_loss: {loss}")

if __name__ == "__main__":
    astra = VexoAstraModel("AstraVisionNet")
    astra.add_layer("Dense", 128, "gelu")
    astra.add_layer("Attention", 64, "softmax")
    astra.add_layer("Dense", 10, "linear")

    vx_ir = astra.compile_to_vexel(optimizer="adamw", lr=0.0005)
    print(vx_ir, "\n")
    astra.train(epochs=3)
  
