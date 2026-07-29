"""
Export MERT (m-a-p/MERT-v1-95M or -330M) to ONNX for music embeddings.

MERT is a music-specialised self-supervised model. Unlike PANNs (AudioSet /
general audio events), it's trained to discriminate WITHIN music, which is what
you want for music-to-music similarity.

The exported graph:
  input  : input_values  [batch, samples]   raw mono waveform @ 24 kHz, normalized
  output : layer_embeddings [batch, L, H]    per-layer, time-mean-pooled
           (L = 13 for 95M / 25 for 330M, H = 768 for 95M / 1024 for 330M)

We pool over TIME inside the graph (fixed-size output regardless of clip length)
but keep the LAYER axis, because which layer you use matters a lot for music
similarity — you pick/aggregate layers on the TypeScript side.

Run this on your OWN machine (needs internet to Hugging Face):
    pip install "transformers>=4.30" torch onnx
    python export_mert_onnx.py --model m-a-p/MERT-v1-95M --out mert.onnx
"""
import argparse, torch, torch.nn as nn
from transformers import AutoModel


class MertEmbeddingWrapper(nn.Module):
    """Return per-layer, time-mean-pooled embeddings: [batch, num_layers, hidden]."""
    def __init__(self, model):
        super().__init__()
        self.model = model

    def forward(self, input_values):                       # [B, samples] @ 24 kHz
        out = self.model(input_values, output_hidden_states=True)
        hs = torch.stack(out.hidden_states, dim=1)         # [B, L, T, H]
        return hs.mean(dim=2)                              # [B, L, H]  (time-pooled)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default="m-a-p/MERT-v1-95M")
    ap.add_argument("--out", default="mert.onnx")
    args = ap.parse_args()

    model = AutoModel.from_pretrained(args.model, trust_remote_code=True)
    model.eval()

    # Some MERT configs add an nnAudio CQT branch that does not trace to ONNX.
    # The public inference path (waveform -> hidden states) does not need it; if
    # export fails complaining about CQT / nnAudio, disabling it here is the fix.
    if getattr(model.config, "feature_extractor_cqt", False):
        print("NOTE: model.config.feature_extractor_cqt=True — disabling for ONNX export.")
        model.config.feature_extractor_cqt = False

    wrapper = MertEmbeddingWrapper(model).eval()

    dummy = torch.randn(1, 24000 * 5)                      # 5 s @ 24 kHz
    with torch.no_grad():
        ref = wrapper(dummy)
    print("torch output shape [B, L, H]:", tuple(ref.shape))

    torch.onnx.export(
        wrapper, dummy, args.out,
        input_names=["input_values"], output_names=["layer_embeddings"],
        dynamic_axes={"input_values": {0: "batch", 1: "samples"},
                      "layer_embeddings": {0: "batch"}},
        opset_version=17, do_constant_folding=True,
    )

    # Consolidate any external-weights sidecar into a single portable file.
    import onnx, os
    m = onnx.load(args.out)
    onnx.save_model(m, args.out, save_as_external_data=False)
    if os.path.exists(args.out + ".data"):
        os.remove(args.out + ".data")
    print(f"Wrote single-file {args.out}  (L={ref.shape[1]}, H={ref.shape[2]})")


if __name__ == "__main__":
    main()