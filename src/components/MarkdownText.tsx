import React from 'react';

interface MarkdownTextProps {
  content: string;
}

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-indigo-700 font-mono text-[13px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MarkdownText: React.FC<MarkdownTextProps> = ({ content }) => {
  const blocks = content.split(/\n```/);
  const nodes: React.ReactNode[] = [];

  blocks.forEach((block, blockIdx) => {
    if (blockIdx % 2 === 1) {
      const firstNewline = block.indexOf('\n');
      const code = firstNewline >= 0 ? block.slice(firstNewline + 1) : block;
      const cleanCode = code.replace(/```$/, '');
      nodes.push(
        <pre
          key={`code-${blockIdx}`}
          className="my-3 p-3.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed"
        >
          <code>{cleanCode}</code>
        </pre>
      );
      return;
    }

    const lines = block.split('\n');
    let listItems: string[] = [];
    let orderedItems: string[] = [];

    const flushLists = (keyPrefix: string) => {
      if (listItems.length > 0) {
        nodes.push(
          <ul key={`${keyPrefix}-ul-${nodes.length}`} className="my-2 space-y-1.5 pl-5 list-disc text-slate-700">
            {listItems.map((item, i) => (
              <li key={i} className="leading-relaxed">
                {renderInline(item)}
              </li>
            ))}
          </ul>
        );
        listItems = [];
      }
      if (orderedItems.length > 0) {
        nodes.push(
          <ol key={`${keyPrefix}-ol-${nodes.length}`} className="my-2 space-y-1.5 pl-5 list-decimal text-slate-700">
            {orderedItems.map((item, i) => (
              <li key={i} className="leading-relaxed">
                {renderInline(item)}
              </li>
            ))}
          </ol>
        );
        orderedItems = [];
      }
    };

    lines.forEach((line, lineIdx) => {
      const trimmed = line.trim();
      if (!trimmed) {
        flushLists(`b${blockIdx}-l${lineIdx}`);
        return;
      }

      if (trimmed.startsWith('### ')) {
        flushLists(`b${blockIdx}-l${lineIdx}`);
        nodes.push(
          <h4 key={`h4-${blockIdx}-${lineIdx}`} className="mt-3 mb-1.5 text-sm font-semibold text-slate-900">
            {renderInline(trimmed.slice(4))}
          </h4>
        );
      } else if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
        flushLists(`b${blockIdx}-l${lineIdx}`);
        const headingText = trimmed.replace(/^#{1,3}\s+/, '');
        nodes.push(
          <h3 key={`h3-${blockIdx}-${lineIdx}`} className="mt-3.5 mb-1.5 text-base font-semibold text-slate-900">
            {renderInline(headingText)}
          </h3>
        );
      } else if (/^[-*]\s+/.test(trimmed)) {
        if (orderedItems.length > 0) flushLists(`b${blockIdx}-l${lineIdx}`);
        listItems.push(trimmed.replace(/^[-*]\s+/, ''));
      } else if (/^\d+\.\s+/.test(trimmed)) {
        if (listItems.length > 0) flushLists(`b${blockIdx}-l${lineIdx}`);
        orderedItems.push(trimmed.replace(/^\d+\.\s+/, ''));
      } else {
        flushLists(`b${blockIdx}-l${lineIdx}`);
        nodes.push(
          <p key={`p-${blockIdx}-${lineIdx}`} className="my-1.5 text-slate-700 leading-relaxed">
            {renderInline(trimmed)}
          </p>
        );
      }
    });

    flushLists(`b${blockIdx}-end`);
  });

  return <div className="text-sm">{nodes}</div>;
};
