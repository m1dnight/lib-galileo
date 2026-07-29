"""
Export PANNs CNN14 (AudioSet) to ONNX, outputting the 2048-d audio embedding.

Usage:
    # 1. Download the pretrained checkpoint (once):
    #    https://zenodo.org/record/3987831/files/Cnn14_mAP%3D0.431.pth?download=1
    #    -> save as Cnn14_mAP=0.431.pth
    # 2. pip install panns_inference torch librosa onnx
    # 3. python export_cnn14_onnx.py --ckpt Cnn14_mAP=0.431.pth --out cnn14.onnx
"""
import argparse, torch, torch.nn as nn
from panns_inference.models import Cnn14

SR, WIN, HOP, MELS, FMIN, FMAX, CLASSES = 32000, 1024, 320, 64, 50, 14000, 527

class EmbeddingWrapper(nn.Module):
    """Return only the 2048-d embedding (not the 527 class logits)."""
    def __init__(self, model):
        super().__init__()
        self.model = model
    def forward(self, waveform):                # waveform: (batch, samples) float32 @ 32kHz
        out = self.model(waveform)              # dict: clipwise_output, embedding
        return out["embedding"]                 # (batch, 2048)

def build(ckpt_path=None):
    model = Cnn14(sample_rate=SR, window_size=WIN, hop_size=HOP,
                  mel_bins=MELS, fmin=FMIN, fmax=FMAX, classes_num=CLASSES)
    if ckpt_path:
        ckpt = torch.load(ckpt_path, map_location="cpu")
        model.load_state_dict(ckpt["model"])
        print(f"Loaded weights from {ckpt_path}")
    else:
        print("No checkpoint given -> RANDOM weights (export-mechanics test only)")
    model.eval()
    return EmbeddingWrapper(model).eval()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ckpt", default=None)
    ap.add_argument("--out", default="cnn14.onnx")
    args = ap.parse_args()
    wrapper = build(args.ckpt)
    dummy = torch.randn(1, SR * 5)              # 5 s of audio @ 32kHz
    with torch.no_grad():
        ref = wrapper(dummy)
    print("torch embedding shape:", tuple(ref.shape))
    torch.onnx.export(
        wrapper, dummy, args.out,
        input_names=["waveform"], output_names=["embedding"],
        dynamic_axes={"waveform": {0: "batch", 1: "samples"},
                      "embedding": {0: "batch"}},
        opset_version=17, do_constant_folding=True,
    )
    # Consolidate any external weight sidecar into a single portable file.
    import onnx, os
    m = onnx.load(args.out)  # auto-loads sibling .onnx.data if present
    onnx.save_model(m, args.out, save_as_external_data=False)
    if os.path.exists(args.out + ".data"):
        os.remove(args.out + ".data")
    print("Wrote single-file", args.out)

if __name__ == "__main__":
    main()