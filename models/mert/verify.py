"""Verify the exported MERT ONNX: shapes, dynamic length, and output dim.
    pip install onnxruntime numpy
    python verify_onnx.py mert.onnx
"""
import sys, numpy as np, onnxruntime as ort

path = sys.argv[1] if len(sys.argv) > 1 else "mert.onnx"
s = ort.InferenceSession(path, providers=["CPUExecutionProvider"])
ins = [(i.name, i.shape) for i in s.get_inputs()]
outs = [(o.name, o.shape) for o in s.get_outputs()]
print("inputs :", ins)
print("outputs:", outs)

# Is the samples axis dynamic? (a string/None in the shape means dynamic)
samples_axis = s.get_inputs()[0].shape[1]
dynamic = not isinstance(samples_axis, int)
print("samples axis:", samples_axis, "->", "DYNAMIC ✅" if dynamic else "FROZEN ❌")

def run(secs):
    x = np.random.randn(1, 24000 * secs).astype(np.float32)
    x = (x - x.mean()) / (x.std() + 1e-7)          # match TS normalization
    y = s.run(None, {"input_values": x})[0]
    print(f"  {secs:>2}s -> output {y.shape}")

print("running at multiple lengths:")
ok = True
for secs in (3, 7, 10):
    try:
        run(secs)
    except Exception as e:
        ok = False
        print(f"  {secs}s FAILED: {str(e)[:120]}")

print("\nRESULT:", "variable-length works — you're good ✅"
      if (dynamic and ok) else
      "re-export needed (samples axis frozen) — use export.py with dynamo=False ❌")