import { useEffect } from 'react';

type BackButtonHandler = () => void | Promise<void>;

// Global stack to store handlers. Last in, First out.
const handlerStack: BackButtonHandler[] = [];

/**
 * Hook to register a custom hardware back button handler.
 * The handler will be called when the back button is pressed.
 * Handlers are executed in LIFO order (Last In, First Out).
 * 
 * @param handler The function to execute. 
 * @param enable Whether the handler is currently active. Defaults to true.
 */
export const useBackButton = (handler: BackButtonHandler, enable: boolean = true) => {
  useEffect(() => {
    if (enable) {
      // Push handler to stack
      handlerStack.push(handler);
    }

    return () => {
      if (enable) {
        // Remove handler from stack (find from end to ensure we remove the correct instance if duplicates exist, though rare)
        const index = handlerStack.lastIndexOf(handler);
        if (index > -1) {
          handlerStack.splice(index, 1);
        }
      }
    };
  }, [handler, enable]);
};

/**
 * Helper to check if any custom handlers are registered
 */
export const hasCustomBackHandlers = () => handlerStack.length > 0;

/**
 * Execute the top-most handler
 * @returns true if a handler was executed, false otherwise
 */
export const executeBackHandler = async (): Promise<boolean> => {
  if (handlerStack.length > 0) {
    const handler = handlerStack[handlerStack.length - 1];
    await handler();
    return true;
  }
  return false;
};
