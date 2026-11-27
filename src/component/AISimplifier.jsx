
import { useState } from "react";
import "./AISimplifier.css";

export default function AISimplifier() {
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function simplifyText() {
    setError("");
    setResult("");

    if (!text.trim()) {
      setError("Please enter some text.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/simplify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ text })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setResult(data.simplifiedText);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="ai-container">
      <h2>AI Text Simplifier</h2>

      <p>Make complicated text easier to read.</p>

      <textarea
        aria-label="Original text"
        value={text}
        maxLength={1500}
        placeholder="Enter complicated text here..."
        onChange={(e) => setText(e.target.value)}
      />

      <button
        onClick={simplifyText}
        disabled={loading}
      >
        {loading ? "Simplifying..." : "Simplify with AI"}
      </button>

      {error && (
        <p className="ai-error" role="alert">
          {error}
        </p>
      )}

      {result && (
        <div className="ai-result" aria-live="polite">
          <h3>Simplified Text</h3>
          <p>{result}</p>
          <small>
            AI-generated text may contain mistakes.
          </small>
        </div>
      )}
    </section>
  );
}
