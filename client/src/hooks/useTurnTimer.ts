import { useState, useEffect, useRef, useCallback } from 'react';

interface TurnTimerOptions {
  totalTime?: number; // Total time in seconds (default: 60)
  warningTime?: number; // Time to show warning (default: 30)
  onTimeout?: () => void; // Callback when time runs out
  enabled?: boolean; // Whether timer is enabled (only for human player's turn)
}

interface TurnTimerState {
  timeRemaining: number; // Seconds remaining
  isWarning: boolean; // True when in warning period (last 30 seconds)
  isRunning: boolean; // True when timer is active
  pause: () => void; // Pause the timer
  resume: () => void; // Resume the timer
  reset: () => void; // Reset the timer to full time
}

export function useTurnTimer({
  totalTime = 60,
  warningTime = 30,
  onTimeout,
  enabled = true,
}: TurnTimerOptions = {}): TurnTimerState {
  const [timeRemaining, setTimeRemaining] = useState(totalTime);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasCalledTimeout = useRef(false);

  const pause = useCallback(() => {
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    setIsPaused(false);
  }, []);

  const reset = useCallback(() => {
    setTimeRemaining(totalTime);
    setIsPaused(false);
    hasCalledTimeout.current = false;
  }, [totalTime]);

  useEffect(() => {
    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Only start timer if enabled
    if (!enabled) {
      setTimeRemaining(totalTime);
      return;
    }

    // Start countdown
    intervalRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        // Don't count down if paused
        if (isPaused) {
          return prev;
        }

        const newTime = prev - 1;

        // Time's up!
        if (newTime <= 0) {
          if (!hasCalledTimeout.current && onTimeout) {
            hasCalledTimeout.current = true;
            onTimeout();
          }
          return 0;
        }

        return newTime;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled, isPaused, onTimeout, totalTime]);

  const isWarning = timeRemaining <= (totalTime - warningTime) && timeRemaining > 0;
  const isRunning = enabled && !isPaused && timeRemaining > 0;

  return {
    timeRemaining,
    isWarning,
    isRunning,
    pause,
    resume,
    reset,
  };
}
