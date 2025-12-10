# AI Prompts Used in Development

This document contains the AI prompts I used during development.

---

## Environment Setup Issues

### Prompt 1: Wrangler Configuration Error
```
I'm getting a TypeScript error in my Worker code:
"Property 'CHAT_SESSION' does not exist on type 'Env'"

My wrangler.jsonc has the durable_objects binding configured. How do I fix the type definitions?
```

**Context**: After configuring Durable Objects, TypeScript couldn't recognize the binding. Used AI to learn about `npm run cf-typegen`.

---

## Durable Objects Implementation

### Prompt 2: Storage API Usage
```
How do I properly store and retrieve conversation history in a Cloudflare Durable Object? 
I need methods to:
- Get message history (array of objects)
- Add a new message
- Clear all messages

Show me the correct syntax for ctx.storage methods.
```

**Context**: First time using Durable Objects storage API. Needed to understand the async/await patterns and proper typing.

---

## Workers AI Integration

### Prompt 3: AI Response Type Error
```
I'm calling Workers AI like this:
const response = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", { messages });

But when I try to access response.response, TypeScript complains. What's the correct way to handle the AI response type?
```

**Context**: The Workers AI response type wasn't properly typed. Learned to use type assertion as a workaround.

---

### Prompt 4: Message History Format
```
What's the correct message format for Llama 3.3 on Workers AI? I want to send conversation history with a system prompt. Should it be an array of {role, content} objects?
```

**Context**: Needed to understand the exact format Workers AI expects for conversation context.

---

## UI Development

### Prompt 5: SVG Icon Implementation
```
I want to replace emoji icons with clean SVG icons for:
- Robot (chat assistant icon)
- Trash can (clear button)
- Send arrow (send button)

Give me simple, minimal SVG code that matches a professional design.
```

**Context**: Wanted a cleaner UI. Asked for SVG code instead of using an icon library to keep the project lightweight.

---

### Prompt 6: CSS Layout Issue
```
My chat messages aren't scrolling properly. The messages div should scroll when there are too many messages, but currently the whole page scrolls. How do I fix the flexbox layout?
```

**Context**: Had issues with the CSS flex container and overflow behavior. Used AI to debug the layout.

---

## Debugging

### Prompt 7: Deployment Error
```
After running `npm run deploy`, I get an error about migrations. My wrangler.jsonc has a migrations array but it references "MyDurableObject" when my class is actually named "ChatSession". How do I fix this?
```

**Context**: Copy-paste error from the template. Used AI to quickly identify the mismatch.

---

### Prompt 8: CORS Issue (didn't end up needing this)
```
Do Cloudflare Workers need CORS headers when the HTML and API are served from the same Worker?
```

**Context**: Was unsure about CORS requirements. Learned that same-origin requests don't need CORS headers.

---

## Code Quality

### Prompt 9: Error Handling Pattern
```
What's the best way to handle errors in Cloudflare Workers? Should I use try-catch blocks around AI calls and Durable Object access?
```

**Context**: Wanted to ensure proper error handling throughout the application.

---

### Prompt 10: TypeScript Best Practices
```
I'm using `as any` to fix a type error with the Workers AI response. Is this okay or is there a better approach for typing third-party responses in TypeScript?
```

**Context**: Wanted to balance pragmatism with proper TypeScript usage.

---

## Documentation

### Prompt 11: README Structure
```
What sections should I include in a README for a Cloudflare Workers project? I want to document:
- How to run it locally
- How to deploy
- The architecture
- API endpoints

Give me a markdown template structure.
```

**Context**: Needed guidance on professional README organization.

---

## Development Approach

I used AI as a:
- **Quick reference** for Cloudflare APIs I hadn't used before
- **Debugger** when I got stuck on specific errors
- **Code reviewer** to check my implementations
- **Documentation assistant** for writing clear explanations

I didn't use AI to:
- Design the overall architecture (I chose Durable Objects + Workers AI + simple frontend myself)
- Write all the code from scratch (I understood each piece before implementing)
- Make design decisions (I specified the minimal UI design I wanted)

**Time saved**: Probably 2-3 hours of reading documentation and debugging type errors.

**Key learnings**:
- How Durable Objects work with storage persistence
- Workers AI message format and response handling
- TypeScript type generation with wrangler
- Edge deployment patterns