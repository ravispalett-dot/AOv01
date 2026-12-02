import React from 'react';
import { ExternalLink } from 'lucide-react';
import {
  AboutSchoolInlineToken,
  parseAboutSchoolContent,
} from '../utils/aboutSchoolRichText';

interface AboutSchoolRichContentProps {
  content: string;
  className?: string;
}

const renderInlineTokens = (tokens: AboutSchoolInlineToken[], keyPrefix: string) =>
  tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (token.type === 'bold') {
      return (
        <strong key={key} className="font-semibold text-slate-900">
          {token.text}
        </strong>
      );
    }
    if (token.type === 'italic') {
      return (
        <em key={key} className="italic text-slate-700">
          {token.text}
        </em>
      );
    }
    if (token.type === 'link') {
      return (
        <a
          key={key}
          href={token.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 font-semibold text-[#0E7490] hover:text-[#192868] underline decoration-[#0E7490]/40 underline-offset-2 transition-colors"
        >
          <span>{token.label}</span>
          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
        </a>
      );
    }
    return <React.Fragment key={key}>{token.text}</React.Fragment>;
  });

export const AboutSchoolRichContent: React.FC<AboutSchoolRichContentProps> = ({
  content,
  className = '',
}) => {
  const blocks = parseAboutSchoolContent(content);

  if (blocks.length === 0) {
    return null;
  }

  return (
    <div className={`space-y-4 text-[15px] text-slate-700 leading-[1.82] ${className}`}>
      {blocks.map((block, index) => {
        if (block.type === 'h2') {
          return (
            <h3
              key={`blk-${index}`}
              className="font-display text-lg sm:text-[19px] font-bold text-[#192868] pt-2 first:pt-0 leading-snug"
            >
              {block.text}
            </h3>
          );
        }

        if (block.type === 'h3') {
          return (
            <h4
              key={`blk-${index}`}
              className="text-sm sm:text-[15px] font-bold uppercase tracking-[0.06em] text-[#9E7422] pt-1.5 first:pt-0"
            >
              {block.text}
            </h4>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={`blk-${index}`} className="space-y-2 pl-1">
              {block.items.map((itemTokens, itemIdx) => (
                <li
                  key={`blk-${index}-li-${itemIdx}`}
                  className="flex items-start gap-2.5 text-[15px] leading-[1.75] text-slate-700"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[10px] h-1.5 w-1.5 rounded-full bg-[#C78C20] shrink-0"
                  />
                  <span className="flex-1">
                    {renderInlineTokens(itemTokens, `li-${index}-${itemIdx}`)}
                  </span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={`blk-${index}`} className="text-[15px] text-slate-700 leading-[1.82]">
            {renderInlineTokens(block.tokens, `p-${index}`)}
          </p>
        );
      })}
    </div>
  );
};
