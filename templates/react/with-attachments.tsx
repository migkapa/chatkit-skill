/**
 * ChatKit React Setup with File Attachments
 *
 * This template demonstrates how to enable file uploads in ChatKit.
 */

import { ChatKit, useChatKit, ChatKitOptions } from '@openai/chatkit-react';

interface AttachmentConfig {
  maxSize?: number;      // Max file size in bytes
  maxCount?: number;     // Max number of files
  accept?: Record<string, string[]>;  // Accepted MIME types
}

interface ChatWithAttachmentsProps {
  attachmentConfig?: AttachmentConfig;
}

export function ChatWithAttachments({
  attachmentConfig = {},
}: ChatWithAttachmentsProps) {
  const {
    maxSize = 20 * 1024 * 1024,  // 20MB default
    maxCount = 5,
    accept = {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
      'text/*': ['.txt', '.md', '.csv'],
      'application/json': ['.json'],
    },
  } = attachmentConfig;

  const options: Partial<ChatKitOptions> = {
    composer: {
      placeholder: 'Type a message or attach files...',
      attachments: {
        // Use 'hosted' for OpenAI-hosted backend
        // Use custom strategy for self-hosted
        uploadStrategy: { type: 'hosted' },
        maxSize,
        maxCount,
        accept,
      },
    },

    // Optional: customize theme
    theme: {
      colorScheme: 'light',
      radius: 'md',
    },

    startScreen: {
      greeting: 'Upload files and ask questions about them!',
      prompts: [
        {
          name: 'Analyze Document',
          prompt: 'I\'d like to upload a document for analysis',
          icon: 'document',
        },
        {
          name: 'Review Image',
          prompt: 'I have an image I\'d like you to look at',
          icon: 'image',
        },
      ],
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
      className="h-[700px] w-full max-w-[450px]"
    />
  );
}

/**
 * For self-hosted backends with custom file upload:
 *
 * const options = {
 *   composer: {
 *     attachments: {
 *       uploadStrategy: {
 *         type: 'custom',
 *         // Direct upload to your server
 *         async upload(file) {
 *           const formData = new FormData();
 *           formData.append('file', file);
 *
 *           const res = await fetch('/api/upload', {
 *             method: 'POST',
 *             body: formData,
 *           });
 *
 *           const { url, id } = await res.json();
 *           return { url, id };
 *         },
 *         // Or two-phase upload with signed URLs
 *         async getUploadUrl(file) {
 *           const res = await fetch('/api/upload/prepare', {
 *             method: 'POST',
 *             headers: { 'Content-Type': 'application/json' },
 *             body: JSON.stringify({
 *               filename: file.name,
 *               contentType: file.type,
 *               size: file.size,
 *             }),
 *           });
 *           return await res.json(); // { uploadUrl, fileId }
 *         },
 *       },
 *     },
 *   },
 * };
 */

/**
 * Usage:
 *
 * // Default configuration (20MB, 5 files, common types)
 * <ChatWithAttachments />
 *
 * // Custom configuration
 * <ChatWithAttachments
 *   attachmentConfig={{
 *     maxSize: 50 * 1024 * 1024,  // 50MB
 *     maxCount: 10,
 *     accept: {
 *       'application/pdf': ['.pdf'],
 *       'image/png': ['.png'],
 *     },
 *   }}
 * />
 */
