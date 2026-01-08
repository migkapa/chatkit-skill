/**
 * ChatKit Vanilla JS - Full Options Configuration
 *
 * This file demonstrates all available options for ChatKit.
 * Include this after loading the ChatKit script.
 */

function initializeChatKit(elementId, customOptions = {}) {
  const chatkit = document.getElementById(elementId);

  if (!chatkit) {
    console.error(`ChatKit element with id "${elementId}" not found`);
    return null;
  }

  // Default options with full configuration
  const defaultOptions = {
    // ============================================
    // API Configuration (Required)
    // ============================================
    api: {
      async getClientSecret(currentClientSecret) {
        if (!currentClientSecret) {
          const res = await fetch('/api/chatkit/session', { method: 'POST' });
          return (await res.json()).client_secret;
        }
        const res = await fetch('/api/chatkit/refresh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ currentClientSecret }),
        });
        return (await res.json()).client_secret;
      },
    },

    // ============================================
    // Theme Configuration
    // ============================================
    theme: {
      // Color scheme: "light" | "dark"
      colorScheme: 'light',

      // Accent color
      color: {
        accent: {
          primary: '#0066CC',  // Hex color
          level: 2,            // 1-5 intensity
        },
      },

      // Border radius: "none" | "sm" | "md" | "lg" | "round"
      radius: 'md',

      // Density: "compact" | "comfortable"
      density: 'comfortable',

      // Typography
      typography: {
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      },
    },

    // ============================================
    // Start Screen Configuration
    // ============================================
    startScreen: {
      greeting: 'How can I help you today?',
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

    // ============================================
    // Composer Configuration
    // ============================================
    composer: {
      placeholder: 'Type a message...',

      // File attachments (optional)
      // attachments: {
      //   uploadStrategy: { type: 'hosted' },
      //   maxSize: 20 * 1024 * 1024,  // 20MB
      //   maxCount: 5,
      //   accept: {
      //     'application/pdf': ['.pdf'],
      //     'image/*': ['.png', '.jpg', '.jpeg'],
      //   },
      // },

      // Composer tools (optional)
      // tools: [
      //   {
      //     id: 'search',
      //     label: 'Search',
      //     icon: 'search',
      //     pinned: true,
      //   },
      // ],
    },

    // ============================================
    // Header Configuration
    // ============================================
    header: {
      enabled: true,
      // Custom buttons (optional)
      // customButtonLeft: {
      //   icon: 'settings-cog',
      //   onClick: () => console.log('Settings'),
      // },
      // customButtonRight: {
      //   icon: 'home',
      //   onClick: () => console.log('Home'),
      // },
    },

    // ============================================
    // History Configuration
    // ============================================
    history: {
      enabled: true,  // Set to false to hide thread history
    },

    // ============================================
    // Locale Override
    // ============================================
    // locale: 'en-US',  // Override browser locale

    // ============================================
    // Entity Tags (@mentions)
    // ============================================
    // entities: {
    //   async onTagSearch(query) {
    //     // Return matching entities
    //     return [
    //       { id: 'user_1', title: 'John Doe', group: 'People', interactive: true },
    //       { id: 'doc_1', title: 'Report.pdf', group: 'Documents', interactive: true },
    //     ];
    //   },
    //   onClick: (entity) => {
    //     console.log('Entity clicked:', entity.id);
    //   },
    //   onRequestPreview: async (entity) => ({
    //     preview: {
    //       type: 'Card',
    //       children: [
    //         { type: 'Text', value: entity.title },
    //       ],
    //     },
    //   }),
    // },

    // ============================================
    // Widget Actions
    // ============================================
    widgets: {
      async onAction(action, item) {
        console.log('Widget action:', action.type, action.payload);

        // Handle client-side actions
        if (action.type === 'open_link') {
          window.open(action.payload.url, '_blank');
        }

        // Forward to server if needed
        // await chatkit.sendAction({
        //   type: 'action_processed',
        //   payload: { originalAction: action.type },
        // });
      },
    },

    // ============================================
    // Client Tools
    // ============================================
    // clientTools: {
    //   show_notification: async ({ message, type }) => {
    //     showNotification(message, type);
    //     return { success: true };
    //   },
    //   open_modal: async ({ modalId }) => {
    //     openModal(modalId);
    //     return { success: true };
    //   },
    // },

    // ============================================
    // Message Configuration
    // ============================================
    // messages: {
    //   feedback: { enabled: true },
    //   annotations: { enabled: true },
    // },
  };

  // Merge custom options
  const options = deepMerge(defaultOptions, customOptions);

  // Apply options
  chatkit.setOptions(options);

  // Return the element for further manipulation
  return chatkit;
}

/**
 * Deep merge utility for combining options
 */
function deepMerge(target, source) {
  const result = { ...target };

  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }

  return result;
}

/**
 * Theme presets for quick styling
 */
const ChatKitThemes = {
  corporateLight: {
    theme: {
      colorScheme: 'light',
      color: { accent: { primary: '#0066CC', level: 2 } },
      radius: 'md',
      density: 'comfortable',
    },
  },
  corporateDark: {
    theme: {
      colorScheme: 'dark',
      color: { accent: { primary: '#4D9FFF', level: 2 } },
      radius: 'md',
      density: 'comfortable',
    },
  },
  minimal: {
    theme: {
      colorScheme: 'light',
      radius: 'sm',
      density: 'compact',
    },
  },
  playful: {
    theme: {
      colorScheme: 'light',
      color: { accent: { primary: '#FF6B6B', level: 3 } },
      radius: 'round',
      density: 'comfortable',
    },
  },
};

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { initializeChatKit, ChatKitThemes };
}

/**
 * Usage Examples:
 *
 * // Basic initialization
 * initializeChatKit('my-chat');
 *
 * // With custom options
 * initializeChatKit('my-chat', {
 *   startScreen: {
 *     greeting: 'Welcome to Support!',
 *   },
 * });
 *
 * // With theme preset
 * initializeChatKit('my-chat', ChatKitThemes.corporateDark);
 *
 * // Combined
 * initializeChatKit('my-chat', {
 *   ...ChatKitThemes.minimal,
 *   startScreen: { greeting: 'Hi there!' },
 * });
 */
