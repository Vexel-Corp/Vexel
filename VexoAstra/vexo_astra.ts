type VexelDType = "f16" | "f32" | "bf16" | "i8";
type ActivationFn = "relu" | "gelu" | "silu" | "softmax";

interface AstraLayerConfig {
  id: string;
  kind: "Linear" | "TransformerBlock" | "Conv2D";
  inFeatures: number;
  outFeatures: number;
  activation: ActivationFn;
}

interface AstraCompileOptions {
  dtype: VexelDType;
  batchSize: number;
  device: "vx-cpu" | "vx-gpu" | "vx-npu";
}

class VexoAstraBuilder {
  private modelName: string;
  private layers: AstraLayerConfig[] = [];

  constructor(modelName: string) {
    this.modelName = modelName;
  }

  public addLayer(config: AstraLayerConfig): this {
    this.layers.push(config);
    return this;
  }

  public emitVexelSource(options: AstraCompileOptions): string {
    const header = `// VexoAstra Model: ${this.modelName} | Device: ${options.device}\n`;
    const body = this.layers
      .map(
        (l) =>
          `  layer ${l.id}: vx.${l.kind}<${options.dtype}>(${l.inFeatures} -> ${l.outFeatures}) @ ${l.activation};`
      )
      .join("\n");

    return `${header}astra_graph ${this.modelName}[batch=${options.batchSize}] {\n${body}\n}`;
  }
}

// Example Usage
const model = new VexoAstraBuilder("AstraNLP_Core")
  .addLayer({ id: "embed", kind: "Linear", inFeatures: 512, outFeatures: 256, activation: "gelu" })
  .addLayer({ id: "attn_1", kind: "TransformerBlock", inFeatures: 256, outFeatures: 256, activation: "silu" })
  .addLayer({ id: "head", kind: "Linear", inFeatures: 256, outFeatures: 32, activation: "softmax" });

const vexelCode = model.emitVexelSource({
  dtype: "bf16",
  batchSize: 16,
  device: "vx-npu",
});

console.log(vexelCode);
