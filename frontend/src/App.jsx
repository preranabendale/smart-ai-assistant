
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  console.log("Smart AI is running");

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedFilename, setUploadedFilename] = useState("");

  const [uploadMessage, setUploadMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  // Page visibility
  const [showUpload, setShowUpload] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Theme
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("smartAITheme") !== "light";
  });

  // Chat History
  const [chats, setChats] = useState(() => {
    return JSON.parse(
      localStorage.getItem("smartAIChats") || "[]"
    );
  });

  const [currentChatId, setCurrentChatId] = useState(null);

  // Save chats
  useEffect(() => {
    localStorage.setItem(
      "smartAIChats",
      JSON.stringify(chats)
    );
  }, [chats]);

  // Save theme
  useEffect(() => {
    localStorage.setItem(
      "smartAITheme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  // Save chat messages
  function saveChat(chatId, updatedMessages) {
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? { ...chat, messages: updatedMessages }
          : chat
      )
    );
  }

  // PDF Upload Function
  async function handleUpload() {
    if (!selectedFile) {
      setUploadMessage("Please select a PDF first!");
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setUploadMessage("Please select a valid PDF file.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    setUploading(true);
    setUploadMessage("Uploading PDF...");

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/upload-pdf",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Upload failed");
      }

      setUploadedFilename(data.filename);

      setUploadMessage(
        `SUCCESS! ${data.message} Total chunks: ${data.total_chunks}`
      );

      setSelectedFile(null);

    } catch (error) {
      console.error("Upload error:", error);
      setUploadMessage("ERROR: " + error.message);

    } finally {
      setUploading(false);
    }
  }

  // Send Chat Message
  async function handleSend() {
    if (!message.trim() || loading) return;

    const currentMessage = message.trim();

    // Create new chat
    let chatId = currentChatId;

    if (!chatId) {
      chatId = Date.now().toString();

      const newChat = {
        id: chatId,
        title: currentMessage.substring(0, 30),
        messages: []
      };

      setChats((prev) => [newChat, ...prev]);
      setCurrentChatId(chatId);
    }

    const updatedMessages = [
      ...messages,
      {
        role: "user",
        text: currentMessage
      }
    ];

    setMessages(updatedMessages);
    saveChat(chatId, updatedMessages);

    setMessage("");
    setLoading(true);

    try {
      const endpoint = uploadedFilename
        ? "http://127.0.0.1:8000/ask-pdf"
        : "http://127.0.0.1:8000/chat";

      const requestBody = uploadedFilename
        ? {
            question: currentMessage,
            filename: uploadedFilename
          }
        : {
            message: currentMessage
          };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Chat request failed");
      }

      const finalMessages = [
        ...updatedMessages,
        {
          role: "assistant",
          text: data.answer
        }
      ];

      setMessages(finalMessages);
      saveChat(chatId, finalMessages);

    } catch (error) {
      console.error("Chat error:", error);

      const finalMessages = [
        ...updatedMessages,
        {
          role: "assistant",
          text: "Error: " + error.message
        }
      ];

      setMessages(finalMessages);
      saveChat(chatId, finalMessages);

    } finally {
      setLoading(false);
    }
  }

  // New Chat
  function handleNewChat() {
    setMessages([]);
    setMessage("");
    setCurrentChatId(null);

    setUploadedFilename("");
    setSelectedFile(null);
    setUploadMessage("");

    setShowUpload(false);
    setShowHistory(false);
    setShowSettings(false);
  }

  // Open old chat
  function handleOpenChat(chat) {
    setCurrentChatId(chat.id);
    setMessages(chat.messages || []);
    setMessage("");

    setUploadedFilename("");

    setShowUpload(false);
    setShowHistory(true);
    setShowSettings(false);
  }

  // Delete individual chat
  function handleDeleteChat(chatId) {
    setChats((prev) =>
      prev.filter((chat) => chat.id !== chatId)
    );

    if (currentChatId === chatId) {
      setMessages([]);
      setMessage("");
      setCurrentChatId(null);
      setUploadedFilename("");
    }
  }

  // Clear all history
  function handleClearHistory() {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete all chat history?"
    );

    if (confirmDelete) {
      setChats([]);
      setMessages([]);
      setMessage("");
      setCurrentChatId(null);
      setUploadedFilename("");
    }
  }

  return (
    <div className={`app ${darkMode ? "dark-theme" : "light-theme"}`}>

      {/* Sidebar */}
      <aside className="sidebar">

        <h2>Smart AI</h2>

        <button onClick={handleNewChat}>
          + New Chat
        </button>

        <h3>Menu</h3>

        {/* Chat History */}
        <p
          className="menu-item"
          onClick={() => {
            setShowHistory(!showHistory);
            setShowUpload(false);
            setShowSettings(false);
          }}
        >
          💬 Chat History
        </p>

        {/* History List */}
        {showHistory && (
          <div className="history-list">

            {chats.length === 0 ? (
              <p className="empty-history">
                No chat history yet
              </p>
            ) : (
              chats.map((chat) => (
                <div
                  key={chat.id}
                  className={`history-item ${
                    currentChatId === chat.id ? "active" : ""
                  }`}
                >
                  <span onClick={() => handleOpenChat(chat)}>
                    {chat.title}
                  </span>

                  <button
                    className="delete-chat"
                    onClick={() => handleDeleteChat(chat.id)}
                    title="Delete chat"
                  >
                    ×
                  </button>
                </div>
              ))
            )}

          </div>
        )}

        {/* Upload PDF */}
        <p
          className="menu-item"
          onClick={() => {
            setShowUpload(true);
            setShowHistory(false);
            setShowSettings(false);
          }}
        >
          📄 Upload PDF
        </p>

        {/* Settings */}
        <p
          className="menu-item"
          onClick={() => {
            setShowSettings(true);
            setShowUpload(false);
            setShowHistory(false);
          }}
        >
          ⚙️ Settings
        </p>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        <header className="navbar">
          <h2>Smart AI Assistant</h2>
        </header>

        {/* SETTINGS PAGE */}
        {showSettings ? (

          <div className="settings-page">

            <h1>⚙️ Settings</h1>

            <p>
              Manage your Smart AI Assistant preferences.
            </p>

            {/* Appearance */}
            <div className="setting-card">

              <h3>Appearance</h3>

              <p>Choose your preferred theme.</p>

              <button
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode
                  ? "Switch to Light Mode ☀️"
                  : "Switch to Dark Mode 🌙"}
              </button>

            </div>

            {/* Chat Settings */}
            <div className="setting-card">

              <h3>Chat Settings</h3>

              <p>Delete all your saved conversations.</p>

              <button
                className="clear-history-btn"
                onClick={handleClearHistory}
              >
                Clear All Chat History
              </button>

            </div>

            {/* About */}
            <div className="setting-card">

              <h3>About</h3>

              <p>Smart AI Assistant</p>

              <p>
                AI Chatbot with Gemini LLM and PDF RAG functionality.
              </p>

            </div>

          </div>

        ) : (

          <>

            <section className="chat-container">

              {/* PDF Upload Section */}
              {showUpload && (
                <div className="upload-section">

                  <h2>Upload Your PDF</h2>

                  <p>Select a PDF file to upload.</p>

                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(e) => {
                      setSelectedFile(
                        e.target.files[0] || null
                      );
                      setUploadMessage("");
                    }}
                  />

                  {selectedFile && (
                    <p>Selected: {selectedFile.name}</p>
                  )}

                  <button
                    onClick={handleUpload}
                    disabled={uploading}
                  >
                    {uploading ? "Uploading..." : "Upload PDF"}
                  </button>

                  {uploadMessage && (
                    <p>{uploadMessage}</p>
                  )}

                  {uploadedFilename && (
                    <p>
                      Active PDF: {uploadedFilename}
                    </p>
                  )}

                </div>
              )}

              {/* Chat Messages */}
              <div className="messages-container">

                {messages.length === 0 ? (
                  <>
                    <h1>Hello! 👋</h1>

                    <p>How can I help you today?</p>

                    {uploadedFilename && (
                      <p>
                        Ask questions about your uploaded PDF!
                      </p>
                    )}
                  </>
                ) : (
                  messages.map((msg, index) => (
                    <div
                      key={index}
                      className={
                        msg.role === "user"
                          ? "user-message"
                          : "ai-message"
                      }
                    >

                      <strong>
                        {msg.role === "user"
                          ? "You"
                          : "Smart AI"}
                      </strong>

                      <p>{msg.text}</p>

                    </div>
                  ))
                )}

                {loading && (
                  <p>Smart AI is thinking...</p>
                )}

              </div>

            </section>

            {/* Chat Input */}
            <div className="chat-input">

              <input
                type="text"
                placeholder={
                  uploadedFilename
                    ? "Ask something about your PDF..."
                    : "Ask me anything..."
                }
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSend();
                  }
                }}
              />

              <button
                onClick={handleSend}
                disabled={loading}
              >
                {loading ? "Thinking..." : "Send"}
              </button>

            </div>

          </>
        )}

      </main>
    </div>
  );
}

export default App;
