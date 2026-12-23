"use client";

import { useEffect, useState } from "react";
import { GitHubCalendar } from "react-github-calendar";

const theme = { light: ["#d6d5ce", "#a9aaa2", "#7c7f76", "#50544c", "#1b1d1c"] };

export function GitHubActivity() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <section id="github-activity" className="wrap sec">
      <div className="sec-head">
        <h2 className="h2">GitHub activity</h2>
        <a className="link small" href="https://github.com/nyxus-git" target="_blank" rel="noreferrer">github.com/nyxus-git</a>
      </div>
      <div className="well label min-h-44 overflow-x-auto p-4" tabIndex={0} role="group" aria-label="Contribution calendar">
        {mounted && (
          <GitHubCalendar username="nyxus-git" theme={theme} colorScheme="light" fontSize={12} blockSize={12} blockMargin={4} blockRadius={1} labels={{ totalCount: "{{count}} contributions in the last year" }} />
        )}
      </div>
    </section>
  );
}
