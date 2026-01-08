"""
ChatKit Session Endpoint - FastAPI

This template provides session management endpoints for ChatKit
when using OpenAI-hosted backends with Agent Builder workflows.

Prerequisites:
1. pip install fastapi uvicorn openai
2. Set OPENAI_API_KEY environment variable
3. Have an Agent Builder workflow ID ready

Run with: uvicorn server:app --reload
"""

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI
import os

app = FastAPI(title="ChatKit API")

# Configure CORS for your frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # Add your frontend URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize OpenAI client
client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

# Your Agent Builder workflow ID
WORKFLOW_ID = os.environ.get("CHATKIT_WORKFLOW_ID", "wf_YOUR_WORKFLOW_ID")


class SessionRequest(BaseModel):
    """Optional request body for session creation."""
    user_id: str | None = None
    metadata: dict | None = None


class RefreshRequest(BaseModel):
    """Request body for session refresh."""
    currentClientSecret: str


@app.post("/api/chatkit/session")
async def create_session(request: SessionRequest | None = None):
    """
    Create a new ChatKit session.

    Returns a client_secret that the frontend uses to connect to the chat.
    """
    try:
        # Build session parameters
        params = {
            "workflow": {"id": WORKFLOW_ID},
        }

        # Add optional user identifier
        if request and request.user_id:
            params["user"] = request.user_id

        # Add optional metadata
        if request and request.metadata:
            params["metadata"] = request.metadata

        # Create session
        session = client.chatkit.sessions.create(**params)

        return {"client_secret": session.client_secret}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/chatkit/refresh")
async def refresh_session(request: RefreshRequest):
    """
    Refresh an existing ChatKit session.

    Called when the client secret is about to expire.
    """
    try:
        # For OpenAI-hosted backends, you typically create a new session
        # with the same parameters
        session = client.chatkit.sessions.create(
            workflow={"id": WORKFLOW_ID},
        )

        return {"client_secret": session.client_secret}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok"}


# ============================================
# Optional: User authentication integration
# ============================================

# from fastapi import Depends
# from your_auth import get_current_user, User

# @app.post("/api/chatkit/session")
# async def create_session(user: User = Depends(get_current_user)):
#     """Create session with authenticated user."""
#     session = client.chatkit.sessions.create(
#         workflow={"id": WORKFLOW_ID},
#         user=user.id,
#         metadata={
#             "user_name": user.name,
#             "user_email": user.email,
#         }
#     )
#     return {"client_secret": session.client_secret}


# ============================================
# Optional: Multiple workflow support
# ============================================

# WORKFLOWS = {
#     "support": "wf_support_workflow_id",
#     "sales": "wf_sales_workflow_id",
#     "onboarding": "wf_onboarding_workflow_id",
# }

# class MultiWorkflowRequest(BaseModel):
#     workflow_name: str
#     user_id: str | None = None

# @app.post("/api/chatkit/session")
# async def create_session(request: MultiWorkflowRequest):
#     workflow_id = WORKFLOWS.get(request.workflow_name)
#     if not workflow_id:
#         raise HTTPException(status_code=400, detail="Invalid workflow name")
#
#     session = client.chatkit.sessions.create(
#         workflow={"id": workflow_id},
#         user=request.user_id,
#     )
#     return {"client_secret": session.client_secret}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
