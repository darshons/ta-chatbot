# Teaching Assistant Chatbot

A Next.js-powered chatbot interface that connects to an Ollama LLM server to provide teaching assistance to students. Features include real-time streaming responses, markdown rendering, conversation export, and admin dashboard for viewing chat history.

## Features

- **Real-time Chat Interface**: Clean, responsive chat UI with streaming responses
- **Markdown Support**: Renders formatted text, code blocks, lists, and tables
- **Conversation Export**: Download individual chat sessions as text files
- **Admin Dashboard**: View all student conversations (password-protected)
- **Persistent Storage**: SQLite database stores all conversations for later review
- **Session-based**: Each chat session gets a unique conversation ID
- **Copy Messages**: Easily copy individual messages to clipboard

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite with better-sqlite3
- **LLM**: Ollama (running on separate machine/local)
- **Markdown**: react-markdown with GitHub Flavored Markdown support

## Prerequisites

1. **Node.js**: Version 18 or higher
2. **Ollama**: Running on a separate machine or locally
   - Download from: https://ollama.ai
   - Pull a model: `ollama pull llama2` (or llama3, mistral, etc.)
   - Ensure Ollama is accessible via HTTP

## Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd ta-chatbot
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:

   The `.env.local` file has been created with default values. Update it if needed:

   ```env
   # Ollama server URL (update if Ollama is on a different machine)
   OLLAMA_URL=http://localhost:11434

   # Ollama model to use
   OLLAMA_MODEL=llama2

   # Admin dashboard password
   ADMIN_PASSWORD=admin123
   ```

   **If Ollama is on a different machine**, update the `OLLAMA_URL`:
   ```env
   OLLAMA_URL=http://192.168.1.100:11434
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Open the application**:
   - Chat interface: [http://localhost:3000](http://localhost:3000)
   - Admin dashboard: [http://localhost:3000/admin](http://localhost:3000/admin)

## Usage

### For Students

1. Navigate to `http://localhost:3000`
2. Type your question in the input field
3. Press "Send" or hit Enter
4. View the AI's streaming response with markdown formatting
5. Hover over messages to copy them
6. Click "Export Chat" to download the conversation

### For Instructors (Admin)

1. Navigate to `http://localhost:3000/admin`
2. Enter the admin password (default: `admin123`)
3. View all student conversations grouped by session
4. Expand/collapse responses to read full content
5. Export all conversations as JSON for analysis

## Project Structure

```
ta-chatbot/
├── app/
│   ├── api/
│   │   ├── chat/
│   │   │   └── route.ts          # Chat API endpoint (Ollama integration)
│   │   └── admin/
│   │       └── conversations/
│   │           └── route.ts      # Admin API endpoint
│   ├── admin/
│   │   └── page.tsx              # Admin dashboard page
│   └── page.tsx                  # Main chat interface
├── lib/
│   └── db.ts                     # Database setup and queries
├── .env.local                    # Environment variables
└── conversations.db              # SQLite database (auto-created)
```

## Configuration

### Changing the Ollama Model

Edit `.env.local`:
```env
OLLAMA_MODEL=llama3
# or mistral, codellama, phi, etc.
```

Available models depend on what you've pulled with Ollama:
- `ollama pull llama3`
- `ollama pull mistral`
- `ollama pull codellama`

### Changing the Admin Password

Edit `.env.local`:
```env
ADMIN_PASSWORD=your_secure_password
```

### Connecting to Remote Ollama

If Ollama is running on a different machine:

1. Ensure Ollama allows external connections:
   ```bash
   # On the Ollama machine, set environment variable
   OLLAMA_HOST=0.0.0.0:11434 ollama serve
   ```

2. Update `.env.local` with the machine's IP:
   ```env
   OLLAMA_URL=http://192.168.1.100:11434
   ```

## Database

The application uses SQLite to store all conversations. The database file (`conversations.db`) is automatically created in the project root on first run.

**Schema**:
- `id`: Auto-incrementing primary key
- `conversation_id`: Unique session identifier
- `student_message`: Student's question
- `ai_response`: AI's complete response
- `timestamp`: Unix timestamp
- `created_at`: DateTime of message creation

## Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Variables for Production

Set these on your hosting platform:
- `OLLAMA_URL`: URL to your Ollama server
- `OLLAMA_MODEL`: Model name to use
- `ADMIN_PASSWORD`: Secure password for admin access

### Hosting Options

- **Vercel**: Easiest for Next.js (add environment variables in dashboard)
- **Docker**: Container includes Node.js and SQLite
- **VPS**: Any server with Node.js 18+

**Note**: Ensure your Ollama server is accessible from your hosting environment.

## Troubleshooting

### "Failed to get response" error

- Check that Ollama is running: `ollama list`
- Verify the `OLLAMA_URL` is correct
- Test Ollama directly: `curl http://localhost:11434/api/generate -d '{"model":"llama2","prompt":"test"}'`
- Check firewall settings if using remote Ollama

### Database errors

- Ensure the app has write permissions in the project directory
- Delete `conversations.db` to reset the database

### Streaming not working

- Check browser console for errors
- Verify API route is returning proper SSE format
- Test with network inspector (should see `text/event-stream`)

## Customization

### Styling

All styles use Tailwind CSS. Modify in `app/page.tsx` and `app/admin/page.tsx`.

### System Prompt

To add a system prompt for the AI, modify `app/api/chat/route.ts`:

```typescript
body: JSON.stringify({
  model: ollamaModel,
  prompt: message,
  system: "You are a helpful teaching assistant for [Course Name]...",
  stream: true,
}),
```

### Adding File Upload

1. Install dependencies: `npm install formidable`
2. Create upload API route
3. Modify chat interface to include file input
4. Send file content in chat request

## License

MIT

## Support

For issues or questions:
1. Check Ollama documentation: https://ollama.ai/docs
2. Review Next.js docs: https://nextjs.org/docs
3. Check the browser console for errors
