import { useState } from "react";
import "./AISimplifier.css";

let generatorPromise = null;

function getGenerator(onProgress) {
  if (!generatorPromise) {
    generatorPromise = import("@huggingface/transformers")
      .then(({ pipeline, env }) => {
        env.allowLocalModels = false;
        env.useBrowserCache = true;

        env.backends.onnx.wasm.numThreads = 1;

        return pipeline(
          "summarization",
          "Xenova/distilbart-cnn-6-6",
          {
            device: "wasm",
            dtype: "q8",
            progress_callback: onProgress
          }
        );
      })
      .catch((error) => {
        generatorPromise = null;
        throw error;
      });
  }

  return generatorPromise;
}

export default function AISimplifier() {
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");

  async function simplifyText() {
    setError("");
    setResult("");
    setProgress("");

    if (!text.trim()) {
      setError("Please enter some text.");
      return;
    }

    setLoading(true);

    try {
      setProgress("Loading AI model...");

      const generator = await getGenerator((data) => {
        if (data.status === "progress") {
          setProgress(
            "Downloading model file: " +
            Math.round(data.progress) + "%"
          );
        }

        if (data.status === "ready") {
          setProgress("AI model ready!");
        }
      });

      setProgress("Generating summary...");

      const output = await generator(text.trim(), {
        max_new_tokens: 50,
        min_length: 5,
        num_beams: 4,
        no_repeat_ngram_size: 3,
        repetition_penalty: 1.2,
        length_penalty: 0.8,
        do_sample: false
      });

      const summary = output[0]?.summary_text
        ?.trim()
        .replace(/\s+/g, " ");

      if (!summary) {
        throw new Error("AI returned an empty response.");
      }

      if (summary.length >= text.trim().length) {
        throw new Error(
          "Try a longer paragraph for a better summary."
        );
      }

      setResult(summary);

    } catch (error) {
      console.error("AI error:", error);
      setError(error.message || "AI could not process text.");

    } finally {
      setLoading(false);
      setProgress("");
    }
  }

  return (
    <section className="ai-container">
      <h2>AI Text Summarizer</h2>

      <p>Make long texts shorter and easier to read.</p>

      <textarea
        aria-label="Original text"
        value={text}
        maxLength={1500}
        placeholder="Enter your text here..."
        onChange={(e) => setText(e.target.value)}
        disabled={loading}
      />

      <button
        onClick={simplifyText}
        disabled={loading}
      >
        {loading ? "Processing..." : "Summarize with AI"}
      </button>

      {loading && (
        <p role="status">{progress}</p>
      )}

      {error && (
        <p className="ai-error" role="alert">
          {error}
        </p>
      )}

      {result && (
        <div className="ai-result" aria-live="polite">
          <h3>AI Summary</h3>
          <p>{result}</p>
          <small>
            AI-generated text may contain mistakes.
          </small>
        </div>
      )}
    </section>
  );
}
