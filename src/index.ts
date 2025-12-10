import { DurableObject } from "cloudflare:workers";

// ChatSession Durable Object - stores conversation history
export class ChatSession extends DurableObject<Env> {
	async getHistory(): Promise<Array<{ role: string; content: string }>> {
		const history = await this.ctx.storage.get<Array<{ role: string; content: string }>>("history");
		return history || [];
	}

	async addMessage(role: string, content: string): Promise<void> {
		const history = await this.getHistory();
		history.push({ role, content });
		await this.ctx.storage.put("history", history);
	}

	async clearHistory(): Promise<void> {
		await this.ctx.storage.delete("history");
	}
}

// Main Worker
export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url);

		// Serve HTML page
		if (url.pathname === "/" && request.method === "GET") {
			return new Response(HTML_PAGE, {
				headers: { "Content-Type": "text/html" },
			});
		}

		// Handle chat API
		if (url.pathname === "/api/chat" && request.method === "POST") {
			try {
				const { message, sessionId } = await request.json() as { message: string; sessionId: string };

				// Get Durable Object instance for this session
				const id = env.CHAT_SESSION.idFromName(sessionId);
				const stub = env.CHAT_SESSION.get(id);

				// Get conversation history
				const history = await stub.getHistory();

				// Add user message to history
				await stub.addMessage("user", message);

				// Prepare messages for AI (system prompt + history + current message)
				const messages = [
					{ role: "system", content: "You are a helpful AI assistant. Keep responses concise and friendly." },
					...history,
					{ role: "user", content: message }
				];

				// Call Workers AI
				const response = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
					messages,
				});

				const aiMessage = (response as any).response || "No response from AI";

				// Save AI response to history
				await stub.addMessage("assistant", aiMessage);

				return Response.json({ response: aiMessage });
			} catch (error) {
				return Response.json({ error: String(error) }, { status: 500 });
			}
		}

		// Clear chat history
		if (url.pathname === "/api/clear" && request.method === "POST") {
			try {
				const { sessionId } = await request.json() as { sessionId: string };
				const id = env.CHAT_SESSION.idFromName(sessionId);
				const stub = env.CHAT_SESSION.get(id);
				await stub.clearHistory();
				return Response.json({ success: true });
			} catch (error) {
				return Response.json({ error: String(error) }, { status: 500 });
			}
		}

		return new Response("Not Found", { status: 404 });
	},
} satisfies ExportedHandler<Env>;

const HTML_PAGE = `
<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>AI Chat Assistant</title>
	<style>
		* { margin: 0; padding: 0; box-sizing: border-box; }
		body {
			font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
			background: #f5f5f5;
			min-height: 100vh;
			display: flex;
			justify-content: center;
			align-items: center;
			padding: 20px;
		}
		.container {
			background: white;
			border-radius: 12px;
			border: 1px solid #e0e0e0;
			box-shadow: 0 2px 8px rgba(0,0,0,0.08);
			width: 100%;
			max-width: 800px;
			height: 600px;
			display: flex;
			flex-direction: column;
		}
		.header {
			padding: 20px 24px;
			background: white;
			border-bottom: 1px solid #e0e0e0;
			border-radius: 12px 12px 0 0;
			display: flex;
			justify-content: space-between;
			align-items: center;
		}
		.header-title {
			display: flex;
			align-items: center;
			gap: 12px;
		}
		.header h1 { 
			font-size: 20px;
			color: #333;
			font-weight: 600;
		}
		.robot-icon {
			width: 28px;
			height: 28px;
		}
		.clear-btn {
			background: white;
			border: 1px solid #ddd;
			color: #666;
			padding: 8px 16px;
			border-radius: 6px;
			cursor: pointer;
			font-size: 14px;
			display: flex;
			align-items: center;
			gap: 6px;
			transition: all 0.2s;
		}
		.clear-btn:hover { 
			background: #f8f8f8;
			border-color: #999;
		}
		.trash-icon {
			width: 16px;
			height: 16px;
		}
		.messages {
			flex: 1;
			overflow-y: auto;
			padding: 20px;
			display: flex;
			flex-direction: column;
			gap: 16px;
			background: #fafafa;
		}
		.message {
			padding: 12px 16px;
			border-radius: 8px;
			max-width: 70%;
			word-wrap: break-word;
			line-height: 1.5;
		}
		.user {
			background: #333;
			color: white;
			align-self: flex-end;
		}
		.assistant {
			background: white;
			color: #333;
			align-self: flex-start;
			border: 1px solid #e0e0e0;
		}
		.input-area {
			padding: 16px 20px;
			border-top: 1px solid #e0e0e0;
			display: flex;
			gap: 12px;
			background: white;
		}
		#messageInput {
			flex: 1;
			padding: 12px 16px;
			border: 1px solid #ddd;
			border-radius: 8px;
			font-size: 15px;
			outline: none;
			transition: border 0.2s;
		}
		#messageInput:focus { 
			border-color: #666;
		}
		#sendBtn {
			background: #333;
			color: white;
			border: none;
			padding: 12px 24px;
			border-radius: 8px;
			font-size: 15px;
			cursor: pointer;
			font-weight: 500;
			display: flex;
			align-items: center;
			gap: 8px;
			transition: background 0.2s;
		}
		#sendBtn:hover { 
			background: #555;
		}
		#sendBtn:disabled {
			opacity: 0.5;
			cursor: not-allowed;
		}
		.send-icon {
			width: 16px;
			height: 16px;
		}
	</style>
</head>
<body>
	<div class="container">
		<div class="header">
			<div class="header-title">
				<svg class="robot-icon" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2">
					<rect x="4" y="8" width="16" height="12" rx="2"/>
					<path d="M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
					<circle cx="9" cy="13" r="1" fill="#333"/>
					<circle cx="15" cy="13" r="1" fill="#333"/>
					<path d="M9 17h6"/>
				</svg>
				<h1>AI Chat Assistant</h1>
			</div>
			<button class="clear-btn" onclick="clearChat()">
				<svg class="trash-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
				</svg>
				Clear
			</button>
		</div>
		<div class="messages" id="messages"></div>
		<div class="input-area">
			<input type="text" id="messageInput" placeholder="Type your message..." onkeypress="handleKeyPress(event)">
			<button id="sendBtn" onclick="sendMessage()">
				<svg class="send-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
				</svg>
				Send
			</button>
		</div>
	</div>

	<script>
		const sessionId = 'user-' + Math.random().toString(36).substring(7);
		const messagesDiv = document.getElementById('messages');
		const messageInput = document.getElementById('messageInput');
		const sendBtn = document.getElementById('sendBtn');

		function addMessage(role, content) {
			const div = document.createElement('div');
			div.className = 'message ' + role;
			div.textContent = content;
			messagesDiv.appendChild(div);
			messagesDiv.scrollTop = messagesDiv.scrollHeight;
		}

		async function sendMessage() {
			const message = messageInput.value.trim();
			if (!message) return;

			addMessage('user', message);
			messageInput.value = '';
			sendBtn.disabled = true;

			try {
				const response = await fetch('/api/chat', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ message, sessionId })
				});

				const data = await response.json();
				addMessage('assistant', data.response);
			} catch (error) {
				addMessage('assistant', 'Error: ' + error.message);
			} finally {
				sendBtn.disabled = false;
				messageInput.focus();
			}
		}

		async function clearChat() {
			try {
				await fetch('/api/clear', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ sessionId })
				});
				messagesDiv.innerHTML = '';
			} catch (error) {
				alert('Error clearing chat: ' + error.message);
			}
		}

		function handleKeyPress(event) {
			if (event.key === 'Enter') sendMessage();
		}

		messageInput.focus();
	</script>
</body>
</html>
`;