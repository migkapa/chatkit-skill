/**
 * ChatKit React Setup with Theming
 *
 * This template demonstrates comprehensive theming options for ChatKit.
 */

import { ChatKit, useChatKit, ChatKitOptions } from '@openai/chatkit-react';

// Theme presets - choose one or customize
const themes = {
  corporateLight: {
    colorScheme: 'light' as const,
    color: { accent: { primary: '#0066CC', level: 2 } },
    radius: 'md' as const,
    density: 'comfortable' as const,
    typography: { fontFamily: "'Inter', sans-serif" },
  },
  corporateDark: {
    colorScheme: 'dark' as const,
    color: { accent: { primary: '#4D9FFF', level: 2 } },
    radius: 'md' as const,
    density: 'comfortable' as const,
    typography: { fontFamily: "'Inter', sans-serif" },
  },
  minimal: {
    colorScheme: 'light' as const,
    radius: 'sm' as const,
    density: 'compact' as const,
  },
  playful: {
    colorScheme: 'light' as const,
    color: { accent: { primary: '#FF6B6B', level: 3 } },
    radius: 'round' as const,
    density: 'comfortable' as const,
  },
};

interface ThemedChatProps {
  theme?: keyof typeof themes;
  greeting?: string;
  placeholder?: string;
}

export function ThemedChat({
  theme = 'corporateLight',
  greeting = 'How can I help you today?',
  placeholder = 'Type a message...',
}: ThemedChatProps) {
  const options: Partial<ChatKitOptions> = {
    // Theming
    theme: themes[theme],

    // Start screen customization
    startScreen: {
      greeting,
      prompts: [
        {
          name: 'Get Started',
          prompt: 'What can you help me with?',
          icon: 'help',
        },
        {
          name: 'Learn More',
          prompt: 'Tell me about your capabilities',
          icon: 'info',
        },
      ],
    },

    // Composer customization
    composer: {
      placeholder,
    },

    // Header customization
    header: {
      enabled: true,
      // Uncomment to add custom buttons:
      // customButtonLeft: {
      //   icon: 'settings-cog',
      //   onClick: () => console.log('Settings clicked'),
      // },
      // customButtonRight: {
      //   icon: 'home',
      //   onClick: () => console.log('Home clicked'),
      // },
    },
  };

  const { control } = useChatKit({
    ...options,
    api: {
      async getClientSecret(existing) {
        if (existing) {
          const res = await fetch('/api/chatkit/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentClientSecret: existing }),
          });
          return (await res.json()).client_secret;
        }

        const res = await fetch('/api/chatkit/session', { method: 'POST' });
        return (await res.json()).client_secret;
      },
    },
  });

  return (
    <ChatKit
      control={control}
      className="h-[600px] w-full max-w-[400px] shadow-lg rounded-lg overflow-hidden"
    />
  );
}

/**
 * Usage examples:
 *
 * // Default corporate light theme
 * <ThemedChat />
 *
 * // Dark theme with custom greeting
 * <ThemedChat
 *   theme="corporateDark"
 *   greeting="Welcome! I'm your AI assistant."
 * />
 *
 * // Minimal theme for compact spaces
 * <ThemedChat theme="minimal" />
 *
 * // Playful theme for consumer apps
 * <ThemedChat
 *   theme="playful"
 *   greeting="Hey there! What's on your mind?"
 *   placeholder="Ask me anything..."
 * />
 */
