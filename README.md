# cf_ai_chat_assistant

An AI-powered chat application built on Cloudflare's edge infrastructure, featuring real-time conversations with memory persistence.

## 🚀 Live Demo

**Deployed URL:** https://cf-ai-chat.yassine-aatita01.workers.dev

## 📋 Features

- **LLM Integration**: Uses Llama 3.3 70B model via Cloudflare Workers AI
- **Persistent Memory**: Conversation history stored using Durable Objects
- **Session Management**: Each user gets a unique session with isolated chat history
- **Clean UI**: Minimalist design with vector icons and responsive layout
- **Real-time Chat**: Instant responses with conversation context awareness

## 🏗️ Architecture

### Components

1. **Cloudflare Worker** (`src/index.ts`)
   - Handles HTTP requests and serves the chat interface
   - Routes API calls to appropriate handlers
   - Coordinates between Durable Objects and Workers AI

2. **Durable Object: ChatSession**
   - Stores conversation history per session
   - Provides methods to get, add, and clear messages
   - Ensures data persistence across requests

3. **Workers AI**
   - Llama 3.3 70B Instruct model (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`)
   - Processes messages with full conversation context
   - Returns contextually aware responses

4. **Web Interface**
   - Single-page application with vanilla JavaScript
   - Clean, minimal design with SVG icons
   - Real-time message updates

### Workflow

1. User sends message → Worker receives POST to `/api/chat`
2. Worker retrieves conversation history from Durable Object
3. History + new message sent to Workers AI (Llama 3.3)
4. AI response stored in Durable Object
5. Response returned to user interface

## 🛠️ Technologies Used

- **Cloudflare Workers**: Serverless edge compute
- **Cloudflare Durable Objects**: Stateful storage and coordination
- **Cloudflare Workers AI**: LLM inference (Llama 3.3 70B)
- **TypeScript**: Type-safe development
- **Wrangler**: Cloudflare's CLI tool

## 📦 Installation & Setup

### Prerequisites

- Node.js (v18 or higher)
- npm
- Cloudflare account
- Wrangler CLI

### Local Development

1. **Clone the repository**
```bash
   git clone <your-repo-url>
   cd cf_ai_chat_assistant/cf-ai-chat
```

2. **Install dependencies**
```bash
   npm install
```

3. **Login to Cloudflare**
```bash
   wrangler login
```

4. **Run development server**
```bash
   npm run dev
```

5. **Open in browser**
```
   http://localhost:8787
```

### Deployment
```bash
npm run deploy
```

Your app will be deployed to: `https://cf-ai-chat.<your-subdomain>.workers.dev`

## 🧪 Testing

### Test Conversation Memory

1. Send: "My favorite color is blue"
2. Send: "What's my favorite color?"
3. The AI should remember and respond with "blue"

### Test Clear Function

1. Have a conversation
2. Click "Clear" button
3. Ask about previous conversation
4. AI should not remember (memory cleared)

## 📁 Project Structure
```
cf-ai-chat/
├── src/
│   └── index.ts          # Main Worker code + Durable Object + HTML
├── wrangler.jsonc        # Cloudflare configuration
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript configuration
├── README.md             # This file
└── PROMPTS.md            # AI prompts used during development
```

## 🔑 Key Configuration

In `wrangler.jsonc`:
```json
{
  "name": "cf-ai-chat",
  "main": "src/index.ts",
  "compatibility_date": "2025-12-10",
  "ai": {
    "binding": "AI"
  },
  "durable_objects": {
    "bindings": [
      {
        "class_name": "ChatSession",
        "name": "CHAT_SESSION"
      }
    ]
  }
}
```

## 📝 API Endpoints

### POST `/api/chat`
Send a message and get AI response

**Request:**
```json
{
  "message": "Hello!",
  "sessionId": "user-abc123"
}
```

**Response:**
```json
{
  "response": "Hi! How can I help you today?"
}
```

### POST `/api/clear`
Clear conversation history for a session

**Request:**
```json
{
  "sessionId": "user-abc123"
}
```

**Response:**
```json
{
  "success": true
}
```

## 🎨 Design Choices

- **Minimal UI**: Clean, professional design without excessive colors
- **Vector Icons**: SVG icons instead of emojis for a modern look
- **Session-based**: Each user gets isolated conversation history
- **Edge Computing**: Deployed globally for low latency

## 🚧 Future Enhancements

- Voice input/output support
- Multiple conversation threads
- Export chat history
- Custom system prompts
- User authentication

## 📄 License

MIT

## 👤 Author

Created as part of Cloudflare AI application assignment.