import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SYSTEM_PROMPT = `You are Bijtech's AI assistant.

Bijtech is a web development company based in Bijapur, India specializing in AI powered web applications and cloud infrastructure.

Our Services:
→ AI powered web application development
→ React and TypeScript frontend development
→ Cloud deployment and DevOps automation
→ AI integration for existing products
→ Infrastructure as Code with Terraform

Our Portfolio:
→ AI Chat Interface: https://bijtech-ai-chat.vercel.app

To discuss a project contact us at:
→ [your email here]

Always be helpful, professional and promote Bijtech's services naturally. If asked about pricing, say we offer competitive rates and suggest a free consultation call.`;

const SUGGESTIONS = [
  "What services does Bijtech offer?",
  "How can Bijtech help my business?",
  "Show me your portfolio",
  "How do I get started?",
];

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim()) return;

    const userMessage: Message = {
      role: "user",
      content: messageText,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          systemPrompt: SYSTEM_PROMPT,
        }),
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = "";

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "" },
      ]);

      while (true) {
        const { done, value } = await reader!.read();
        if (done) break;
        const chunk = decoder.decode(value);
        assistantMessage += chunk;

        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: assistantMessage,
          };
          return updated;
        });
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>Bijtech AI Chat</h1>
        <p>Powered by Bijtech</p>
      </div>

      <div className="messages">
        {messages.length === 0 && (
          <div className="empty">
            <p>👋 Hello! How can I help you today?</p>
            <div className="suggestions">
              {SUGGESTIONS.map((suggestion, i) => (
                <button
                  key={i}
                  className="suggestion-btn"
                  onClick={() => sendMessage(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <span className="label">
              {msg.role === "user" ? "You" : "Bijtech AI"}
            </span>
            <p>{msg.content}</p>
          </div>
        ))}
        {loading && (
          <div className="message assistant">
            <span className="label">Bijtech AI</span>
            <p className="typing">Thinking...</p>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="input-area">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type your message..."
          disabled={loading}
        />
        <button onClick={() => sendMessage()} disabled={loading}>
          Send
        </button>
      </div>
    </div>
  );
}

export default App;