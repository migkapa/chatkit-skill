/**
 * Basic ChatKit React Setup
 *
 * This template provides a minimal setup for embedding ChatKit in a React application.
 *
 * Prerequisites:
 * 1. npm install @openai/chatkit-react
 * 2. Create a session endpoint on your server (see server templates)
 * 3. Have an Agent Builder workflow ID ready
 */

import { ChatKit, useChatKit } from '@openai/chatkit-react';

export function BasicChat() {
  const { control } = useChatKit({
    api: {
      /**
       * Called when ChatKit needs a client secret.
       * @param existing - Current client secret if refreshing
       * @returns Promise<string> - New client secret
       */
      async getClientSecret(existing) {
        if (existing) {
          // Implement session refresh if needed
          const res = await fetch('/api/chatkit/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentClientSecret: existing }),
          });
          const { client_secret } = await res.json();
          return client_secret;
        }

        // Create new session
        const res = await fetch('/api/chatkit/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        const { client_secret } = await res.json();
        return client_secret;
      },
    },
  });

  return (
    <ChatKit
      control={control}
      className="h-[600px] w-full max-w-[400px]"
    />
  );
}

/**
 * Usage in your app:
 *
 * import { BasicChat } from './BasicChat';
 *
 * function App() {
 *   return (
 *     <div className="flex justify-center items-center min-h-screen">
 *       <BasicChat />
 *     </div>
 *   );
 * }
 */
