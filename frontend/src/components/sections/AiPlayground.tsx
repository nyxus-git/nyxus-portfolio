"use client";

import { useState, useRef } from "react";

interface Prediction {
  label: string;
  score: number;
}

const EXAMPLES = [
  "This AI project is absolutely amazing and innovative!",
  "I'm disappointed with the results, it didn't work as expected.",
  "Building neural networks is both challenging and rewarding.",
  "The training loss converged but accuracy on validation is poor.",
  "Open source contributions make the world a better place.",
];

type Status = "idle" | "loading-model" | "ready" | "running" | "error";

export function AiPlayground() {
  const [text, setText] = useState("");
  const [results, setResults] = useState<Prediction[] | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const classifierRef = useRef<any>(null);

  const loadModel = async () => {
    if (classifierRef.current) return classifierRef.current;

    setStatus("loading-model");
    setProgress(0);
    setErrorMsg(null);

    try {
      const { pipeline, env } = await import("@huggingface/transformers");
      env.allowLocalModels = false;

      const classifier = await pipeline(
        "sentiment-analysis",
        "Xenova/distilbert-base-uncased-finetuned-sst-2-english",
        {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          progress_callback: (p: any) => {
            if (p.status === "downloading" && p.total) {
              setProgress(Math.round((p.loaded / p.total) * 100));
            }
          },
        }
      );

      classifierRef.current = classifier;
      setStatus("ready");
      return classifier;
    } catch (e) {
      console.error(e);
      setStatus("error");
      setErrorMsg("Failed to load model. Please refresh and try again.");
      return null;
    }
  };

  const analyze = async (input?: string) => {
    const query = (input ?? text).trim().slice(0, 512);
    if (!query) return;

    if (input) setText(input);
    setResults(null);
    setErrorMsg(null);
    setStatus(classifierRef.current ? "running" : "loading-model");

    const classifier = await loadModel();
    if (!classifier) return;

    setStatus("running");
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const output: any = await classifier(query, { topk: 2 });
      const preds: Prediction[] = Array.isArray(output[0]) ? output[0] : output;
      setResults(preds.sort((a, b) => b.score - a.score));
      setStatus("ready");
    } catch {
      setStatus("error");
      setErrorMsg("Inference failed. Please try again.");
    }
  };

  const reset = () => {
    setResults(null);
    setText("");
    setErrorMsg(null);
    setStatus(classifierRef.current ? "ready" : "idle");
  };

  const isLoading = status === "loading-model" || status === "running";
  const top = results?.[0];

  return (
    <section id="ai-playground" className="wrap sec">
      <div className="split">
        <div>
          <h2 className="h2">Try a model</h2>
          <p className="small mt-3">Sentiment analysis running in your browser. Nothing you type is sent to a server.</p>
          <p className="label mt-3">DistilBERT SST-2, ONNX and WebAssembly</p>
        </div>
        <div>
          <label htmlFor="play-text" className="label">Sentence ({text.length}/512)</label>
          <textarea
            id="play-text"
            className="field mt-1"
            rows={3}
            maxLength={512}
            value={text}
            disabled={isLoading}
            placeholder="Type a sentence, then press Analyse"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) analyze(); }}
          />
          <div className="btns mt-3">
            <button type="button" className="btn btn-solid" onClick={() => analyze()} disabled={isLoading || !text.trim()}>
              {status === "loading-model" ? "Loading model" : status === "running" ? "Running" : "Analyse"}
            </button>
            {(results || errorMsg) && <button type="button" className="btn" onClick={reset}>Reset</button>}
          </div>

          <div aria-live="polite">
            {status === "loading-model" && <p className="label mt-3">Downloading model weights: {progress}%. Cached after the first run.</p>}
            {errorMsg && <p role="alert" className="status small mt-3">{errorMsg}</p>}
            {top && (
              <div className="well mt-4 p-4">
                <p className="h3">{top.label.toLowerCase()}</p>
                {results!.map((r) => (
                  <div key={r.label} className="mt-2 grid grid-cols-[80px_minmax(0,1fr)_64px] items-center gap-3">
                    <span className="label">{r.label.toLowerCase()}</span>
                    <span className="h-1.5 bg-border"><span className="block h-full bg-foreground" style={{ width: `${r.score * 100}%` }} /></span>
                    <span className="label text-right">{(r.score * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="label mt-6 border-b pb-1">Examples</p>
          <ul className="rows">
            {EXAMPLES.map((ex) => (
              <li key={ex}>
                <button type="button" className="small w-full cursor-pointer py-2 text-left hover:bg-secondary" disabled={isLoading} onClick={() => analyze(ex)}>{ex}</button>
              </li>
            ))}
          </ul>
          <div className="btns mt-4">
            <a className="btn" href="https://huggingface.co/nyxus-AI" target="_blank" rel="noreferrer">My Hugging Face</a>
            <a className="btn" href="https://huggingface.co/Xenova/distilbert-base-uncased-finetuned-sst-2-english" target="_blank" rel="noreferrer">Model card</a>
            <a className="btn" href="https://github.com/huggingface/transformers.js" target="_blank" rel="noreferrer">Transformers.js</a>
          </div>
        </div>
      </div>
    </section>
  );
}
