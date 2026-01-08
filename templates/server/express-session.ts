/**
 * ChatKit Session Endpoint - Express/TypeScript
 *
 * This template provides session management endpoints for ChatKit
 * when using OpenAI-hosted backends with Agent Builder workflows.
 *
 * Prerequisites:
 * 1. npm install express openai cors dotenv
 * 2. npm install -D typescript @types/express @types/cors ts-node
 * 3. Set OPENAI_API_KEY environment variable
 * 4. Have an Agent Builder workflow ID ready
 *
 * Run with: npx ts-node server.ts
 */

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 8000;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true,
}));
app.use(express.json());

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Your Agent Builder workflow ID
const WORKFLOW_ID = process.env.CHATKIT_WORKFLOW_ID || 'wf_YOUR_WORKFLOW_ID';

// Types
interface SessionRequest {
  user_id?: string;
  metadata?: Record<string, unknown>;
}

interface RefreshRequest {
  currentClientSecret: string;
}

/**
 * Create a new ChatKit session
 */
app.post('/api/chatkit/session', async (req: Request<{}, {}, SessionRequest>, res: Response) => {
  try {
    const { user_id, metadata } = req.body;

    // Build session parameters
    const params: Parameters<typeof openai.chatkit.sessions.create>[0] = {
      workflow: { id: WORKFLOW_ID },
    };

    // Add optional user identifier
    if (user_id) {
      params.user = user_id;
    }

    // Add optional metadata
    if (metadata) {
      params.metadata = metadata;
    }

    // Create session
    const session = await openai.chatkit.sessions.create(params);

    res.json({ client_secret: session.client_secret });
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to create session',
    });
  }
});

/**
 * Refresh an existing ChatKit session
 */
app.post('/api/chatkit/refresh', async (req: Request<{}, {}, RefreshRequest>, res: Response) => {
  try {
    // For OpenAI-hosted backends, create a new session
    const session = await openai.chatkit.sessions.create({
      workflow: { id: WORKFLOW_ID },
    });

    res.json({ client_secret: session.client_secret });
  } catch (error) {
    console.error('Error refreshing session:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to refresh session',
    });
  }
});

/**
 * Health check endpoint
 */
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
  console.log(`ChatKit server running at http://localhost:${port}`);
});

// ============================================
// Optional: User authentication integration
// ============================================

/*
import { authenticateUser, User } from './auth';

// Middleware to authenticate requests
const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }
    req.user = await authenticateUser(token);
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

app.post('/api/chatkit/session', authMiddleware, async (req: Request, res: Response) => {
  const session = await openai.chatkit.sessions.create({
    workflow: { id: WORKFLOW_ID },
    user: req.user!.id,
    metadata: {
      user_name: req.user!.name,
      user_email: req.user!.email,
    },
  });
  res.json({ client_secret: session.client_secret });
});
*/

// ============================================
// Optional: Multiple workflow support
// ============================================

/*
const WORKFLOWS: Record<string, string> = {
  support: 'wf_support_workflow_id',
  sales: 'wf_sales_workflow_id',
  onboarding: 'wf_onboarding_workflow_id',
};

interface MultiWorkflowRequest {
  workflow_name: string;
  user_id?: string;
}

app.post('/api/chatkit/session', async (req: Request<{}, {}, MultiWorkflowRequest>, res: Response) => {
  const { workflow_name, user_id } = req.body;

  const workflowId = WORKFLOWS[workflow_name];
  if (!workflowId) {
    return res.status(400).json({ error: 'Invalid workflow name' });
  }

  const session = await openai.chatkit.sessions.create({
    workflow: { id: workflowId },
    user: user_id,
  });

  res.json({ client_secret: session.client_secret });
});
*/

export default app;
