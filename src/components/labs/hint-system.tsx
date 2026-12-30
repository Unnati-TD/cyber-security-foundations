'use client';

import { useState } from 'react';
import { HelpCircle, Lightbulb, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ByteTip } from '@/components/ui/byte-mascot';

interface HintSystemProps {
  hintText: string;
  explainText: string;
  showMeHowText?: string;
  onHintUsed?: () => void;
  onShowMeHow?: () => void;
}

export function HintSystem({
  hintText,
  explainText,
  showMeHowText,
  onHintUsed,
  onShowMeHow,
}: HintSystemProps) {
  const [showHint, setShowHint] = useState(false);
  const [showExplain, setShowExplain] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  const toggleHint = () => {
    const next = !showHint;
    setShowHint(next);
    if (next) onHintUsed?.();
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={toggleHint}>
          <Lightbulb className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
          {showHint ? 'Hide Hint' : 'Show Hint'}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setShowExplain((v) => !v)}>
          <HelpCircle className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
          {showExplain ? 'Hide Explanation' : 'Explain This'}
        </Button>
        {showMeHowText && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setShowDemo((v) => !v);
              onShowMeHow?.();
            }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Show Me How
          </Button>
        )}
      </div>

      {showHint && (
        <ByteTip mood="thinking" tone="amber" title="Byte's Hint">
          <p>{hintText}</p>
        </ByteTip>
      )}
      {showExplain && (
        <ByteTip mood="happy" tone="indigo" title="Why this matters">
          <p>{explainText}</p>
        </ByteTip>
      )}
      {showDemo && showMeHowText && (
        <ByteTip mood="happy" tone="blue" title="Step-by-step walkthrough">
          <p>{showMeHowText}</p>
        </ByteTip>
      )}
    </div>
  );
}
