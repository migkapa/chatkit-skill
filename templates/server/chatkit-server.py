"""
Self-Hosted ChatKit Server

This template provides a complete self-hosted ChatKit server implementation
using the ChatKit Python SDK and OpenAI Agents SDK.

Prerequisites:
1. pip install openai-chatkit openai-agents fastapi uvicorn
2. Set OPENAI_API_KEY environment variable

Run with: uvicorn server:app --reload
"""

from datetime import datetime
from typing import Any, AsyncIterator
from fastapi import FastAPI, Request
from fastapi.responses import StreamingResponse, Response
from fastapi.middleware.cors import CORSMiddleware

from chatkit import (
    ChatKitServer,
    Event,
    StreamingResult,
    ThreadMetadata,
    Action,
    ActionConfig,
    WidgetItem,
    UserMessageItem,
    ClientToolCallOutputItem,
    HiddenContextItem,
    ProgressUpdateEvent,
    WidgetUpdateEvent,
)
from chatkit.store import SQLiteStore
from chatkit.files import DiskFileStore
from chatkit.widgets import (
    Card,
    Text,
    Title,
    Button,
    Row,
    Col,
    Badge,
    Divider,
    stream_widget,
)

from agents import Agent, Runner, function_tool
from agents.run import RunContextWrapper

# ============================================
# Agent Context
# ============================================

class AgentContext:
    """Context passed through agent runs."""

    def __init__(
        self,
        thread: ThreadMetadata,
        store: SQLiteStore,
        request_context: Any,
    ):
        self.thread = thread
        self.store = store
        self.request_context = request_context
        self.client_tool_call = None  # Set by tools that need client execution


# ============================================
# Agent Tools
# ============================================

@function_tool(description="Get the current date and time")
async def get_current_time(ctx: RunContextWrapper[AgentContext]) -> str:
    """Returns the current date and time."""
    return datetime.now().isoformat()


@function_tool(description="Search for information in the knowledge base")
async def search_knowledge_base(
    ctx: RunContextWrapper[AgentContext],
    query: str,
) -> str:
    """Search the knowledge base for relevant information."""
    # Implement your search logic here
    return f"Search results for: {query}"


@function_tool(description="Create a support ticket")
async def create_ticket(
    ctx: RunContextWrapper[AgentContext],
    title: str,
    description: str,
    priority: str = "medium",
) -> dict:
    """Create a new support ticket."""
    # Implement ticket creation logic
    ticket_id = f"TICKET-{datetime.now().strftime('%Y%m%d%H%M%S')}"
    return {
        "ticket_id": ticket_id,
        "title": title,
        "priority": priority,
        "status": "created",
    }


# ============================================
# ChatKit Server Implementation
# ============================================

class MyChatKitServer(ChatKitServer):
    """Custom ChatKit server with agent integration."""

    def __init__(self, data_store: SQLiteStore, file_store: DiskFileStore):
        super().__init__(data_store, file_store)

        # Define your agent
        self.assistant = Agent(
            model="gpt-4.1",
            name="Assistant",
            instructions="""You are a helpful assistant. You can:
            - Answer questions about our products and services
            - Search our knowledge base for information
            - Create support tickets when needed
            - Provide current date/time information

            Be concise and helpful. Use tools when appropriate.""",
            tools=[
                get_current_time,
                search_knowledge_base,
                create_ticket,
            ],
        )

    async def respond(
        self,
        thread: ThreadMetadata,
        input: UserMessageItem | ClientToolCallOutputItem,
        context: Any,
    ) -> AsyncIterator[Event]:
        """
        Handle user messages and client tool outputs.

        This method is called whenever a user sends a message
        or a client tool returns output.
        """
        agent_context = AgentContext(
            thread=thread,
            store=self.store,
            request_context=context,
        )

        # Run the agent
        result = Runner.run_streamed(
            self.assistant,
            await self.to_input_item(input),
            context=agent_context,
        )

        # Stream the response
        async for event in self.stream_agent_response(agent_context, result):
            yield event

    async def action(
        self,
        thread: ThreadMetadata,
        action: Action[str, Any],
        sender: WidgetItem | None,
        context: Any,
    ) -> AsyncIterator[Event]:
        """
        Handle widget actions.

        This method is called when a user interacts with a widget
        that has an action configured.
        """
        if action.type == "confirm_action":
            # Handle confirmation
            item_id = action.payload.get("id")
            await self.process_confirmation(item_id)

            # Update the widget
            yield WidgetUpdateEvent(
                item_id=sender.id if sender else None,
                widget=Card(
                    children=[
                        Text(value="Action confirmed!"),
                        Badge(label="Complete", color="success"),
                    ]
                ),
            )

        elif action.type == "cancel_action":
            # Handle cancellation
            yield WidgetUpdateEvent(
                item_id=sender.id if sender else None,
                widget=Card(
                    children=[
                        Text(value="Action cancelled."),
                    ]
                ),
            )

        elif action.type == "submit_form":
            # Handle form submission
            name = action.payload.get("name")
            email = action.payload.get("email")
            message = action.payload.get("message")

            # Process the form
            await self.process_form(name, email, message)

            # Add context for the model
            await self.store.add_thread_item(
                thread.id,
                HiddenContextItem(
                    id=f"form_{datetime.now().timestamp()}",
                    created_at=datetime.now(),
                    content=f"<USER_ACTION>User submitted form: name={name}, email={email}</USER_ACTION>",
                ),
                context,
            )

            # Generate a response
            async for event in self.generate(context, thread):
                yield event

        elif action.type == "load_more":
            # Handle pagination
            page = action.payload.get("page", 1)
            items = await self.load_items(page)

            yield WidgetUpdateEvent(
                item_id=sender.id if sender else None,
                widget=self.create_items_widget(items, page),
            )

    async def to_input_item(self, input):
        """Convert ChatKit input to agent input format."""
        # Implement based on your agent SDK
        return input

    async def stream_agent_response(self, context, result):
        """Stream agent response events."""
        async for chunk in result:
            yield chunk

    async def generate(self, context, thread):
        """Generate a new response from the agent."""
        # Implement response generation
        pass

    async def process_confirmation(self, item_id):
        """Process a confirmation action."""
        pass

    async def process_form(self, name, email, message):
        """Process form submission."""
        pass

    async def load_items(self, page):
        """Load paginated items."""
        return []

    def create_items_widget(self, items, page):
        """Create a widget displaying items."""
        return Card(
            children=[
                Title(value=f"Items (Page {page})"),
                *[Text(value=str(item)) for item in items],
            ]
        )


# ============================================
# FastAPI Application
# ============================================

app = FastAPI(title="ChatKit Self-Hosted Server")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize stores and server
data_store = SQLiteStore("chatkit.db")
file_store = DiskFileStore(data_store, "./uploads")
server = MyChatKitServer(data_store, file_store)


@app.post("/chatkit")
async def chatkit_endpoint(request: Request):
    """Main ChatKit endpoint handling all requests."""
    body = await request.body()

    # Process the request
    result = await server.process(body, {})

    # Return streaming or JSON response
    if isinstance(result, StreamingResult):
        return StreamingResponse(
            result,
            media_type="text/event-stream",
        )

    return Response(
        content=result.json,
        media_type="application/json",
    )


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "ok"}


# ============================================
# Widget Examples (for reference)
# ============================================

def create_confirmation_widget(title: str, message: str, item_id: str):
    """Create a confirmation dialog widget."""
    return Card(
        children=[
            Title(value=title),
            Text(value=message),
        ],
        confirm={
            "label": "Confirm",
            "action": ActionConfig(
                type="confirm_action",
                payload={"id": item_id},
            ),
        },
        cancel={
            "label": "Cancel",
            "action": ActionConfig(type="cancel_action"),
        },
    )


def create_ticket_widget(ticket):
    """Create a ticket display widget."""
    status_color = {
        "open": "info",
        "in_progress": "warning",
        "resolved": "success",
        "closed": "secondary",
    }.get(ticket["status"], "secondary")

    return Card(
        children=[
            Row(
                children=[
                    Title(value=ticket["title"], size="lg"),
                    Badge(label=ticket["status"], color=status_color),
                ],
                justify="between",
                align="center",
            ),
            Divider(),
            Text(value=ticket["description"]),
            Row(
                children=[
                    Text(value=f"ID: {ticket['id']}", size="sm", color="secondary"),
                    Text(value=f"Priority: {ticket['priority']}", size="sm", color="secondary"),
                ],
                gap=16,
            ),
        ],
        padding=16,
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
