"use client";

import { useEffect, useState } from "react";

interface HFModel {
  id: string;
  modelId: string;
  pipeline_tag?: string;
  downloads?: number;
  likes?: number;
  lastModified?: string;
}

const TASK_LABELS: Record<string, string> = {
  "text-classification": "Text Classification",
  "token-classification": "NER",
  "image-classification": "Image Classification",
  "object-detection": "Object Detection",
  "text-generation": "Text Generation",
  "fill-mask": "Fill Mask",
  "feature-extraction": "Embeddings",
  "question-answering": "QA",
};

function formatNumber(n: number | undefined): string {
  if (!n) return "0";
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

export function ModelHub() {
  const [models, setModels] = useState<HFModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("https://huggingface.co/api/models?author=nyxus-AI&sort=downloads&direction=-1&limit=6")
      .then((res) => {
        if (!res.ok) throw new Error("Failed");
        return res.json();
      })
      .then((data: HFModel[]) => {
        setModels(data);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, []);

  if (!loading && !error && models.length === 0) return null;

  return (
    <section id="model-hub" className="wrap sec">
      <div className="split">
        <div>
          <h2 className="h2">Models</h2>
          <a className="link small mt-3 inline-block" href="https://huggingface.co/nyxus-AI" target="_blank" rel="noreferrer">All on Hugging Face</a>
        </div>
        {loading ? (
          <p className="label">Loading models</p>
        ) : error ? (
          <p className="small">The model list did not load. It is on Hugging Face at nyxus-AI.</p>
        ) : (
          <ul className="rows">
            {models.map((m) => {
              const name = m.modelId?.replace("nyxus-AI/", "") ?? m.id;
              return (
                <li key={m.id}>
                  <a href={`https://huggingface.co/${m.modelId ?? m.id}`} target="_blank" rel="noreferrer" className="flex flex-wrap items-baseline justify-between gap-x-6 py-3 hover:bg-secondary">
                    <span className="h4">{name}</span>
                    <span className="label">
                      {TASK_LABELS[m.pipeline_tag ?? ""] ?? m.pipeline_tag ?? "Model"} / {formatNumber(m.downloads)} downloads / {formatNumber(m.likes)} likes
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
