import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import Navbar from "../components/Navbar";

export default function ChatPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const senderId = Number(sessionStorage.getItem("userId"));
  const receiverId = Number(id);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!sessionStorage.getItem("token")) { navigate("/login"); return; }
    loadMessages();
    const interval = setInterval(loadMessages, 5000);
    return () => clearInterval(interval);
  }, [senderId, receiverId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadMessages = async () => {
    try {
      const res = await api.get(`/api/chat/${senderId}/${receiverId}`);
      setMessages(res.data);
    } catch (err) {
      console.error("Chat load error:", err);
    }
  };

  const sendMessage = async () => {
    if (!text.trim() || sending) return;
    if (senderId === receiverId) { alert("You cannot chat with yourself."); return; }
    setSending(true);
    try {
      await api.post("/api/chat/send", { senderId, receiverId, message: text });
      setText("");
      await loadMessages();
    } catch (err) {
      console.error("Send error:", err);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return "";
    try {
      return new Date(timeStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch { return ""; }
  };

  const groupedMessages = messages.reduce((groups, msg) => {
    const date = msg.time ? new Date(msg.time).toLocaleDateString() : "Today";
    if (!groups[date]) groups[date] = [];
    groups[date].push(msg);
    return groups;
  }, {});

  return (
    <div className="page-wrapper" style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <Navbar />

      {/* Chat header */}
      <div style={styles.chatHeader}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate("/matches")}>← Back</button>
        <div style={styles.chatHeaderInfo}>
          <div style={styles.chatAvatar}>{receiverId}</div>
          <div>
            <div style={styles.chatName}>User #{receiverId}</div>
            <div style={styles.chatStatus}>
              <span style={styles.statusDot}></span> Online
            </div>
          </div>
        </div>
        <div />
      </div>

      {/* Messages area */}
      <div style={styles.messagesArea}>
        {messages.length === 0 ? (
          <div style={styles.emptyChat}>
            <div style={styles.emptyChatIcon}>💌</div>
            <p style={styles.emptyChatTitle}>Start the conversation</p>
            <p style={styles.emptyChatSub}>Send a warm greeting to begin your journey together</p>
          </div>
        ) : (
          Object.entries(groupedMessages).map(([date, msgs]) => (
            <div key={date}>
              <div style={styles.dateDivider}>
                <span style={styles.dateDividerText}>{date}</span>
              </div>
              {msgs.map((msg) => {
                const isSelf = msg.senderId === senderId;
                return (
                  <div key={msg.id} style={{ ...styles.msgRow, justifyContent: isSelf ? "flex-end" : "flex-start" }}>
                    {!isSelf && <div style={styles.msgAvatar}>{receiverId.toString().charAt(0)}</div>}
                    <div style={{
                      ...styles.bubble,
                      ...(isSelf ? styles.bubbleSelf : styles.bubbleOther),
                    }}>
                      <div style={styles.msgText}>{msg.message}</div>
                      <div style={{ ...styles.msgTime, textAlign: isSelf ? "right" : "left" }}>
                        {formatTime(msg.time)}
                        {isSelf && <span style={styles.checkmark}> ✓✓</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div style={styles.inputArea}>
        <div style={styles.inputWrap}>
          <textarea
            ref={inputRef}
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Type a message… (Enter to send)"
            style={styles.textarea}
            rows={1}
          />
          <button
            onClick={sendMessage}
            disabled={!text.trim() || sending}
            style={{
              ...styles.sendBtn,
              opacity: !text.trim() || sending ? 0.5 : 1,
            }}
          >
            {sending ? "⏳" : "➤"}
          </button>
        </div>
        <p style={styles.inputHint}>Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}

const styles = {
  chatHeader: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "14px 28px",
    background: "white",
    borderBottom: "1px solid #E8DDD6",
    boxShadow: "0 2px 8px rgba(107,45,62,0.06)",
    flexShrink: 0,
  },
  chatHeaderInfo: { display: "flex", alignItems: "center", gap: 12 },
  chatAvatar: {
    width: 42, height: 42, borderRadius: "50%",
    background: "linear-gradient(135deg, #E8C4B4, #C97D68)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.1rem", fontWeight: 600, color: "white",
  },
  chatName: { fontWeight: 600, color: "#2C2420", fontSize: "0.95rem" },
  chatStatus: { display: "flex", alignItems: "center", gap: 5, fontSize: "0.78rem", color: "#8B7D76" },
  statusDot: {
    width: 7, height: 7, borderRadius: "50%",
    background: "#4caf50", display: "inline-block",
  },
  messagesArea: {
    flex: 1, overflowY: "auto",
    padding: "24px 32px",
    background: "#FAF6F0",
    backgroundImage: "radial-gradient(circle at 20% 80%, rgba(232,196,180,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(201,168,76,0.08) 0%, transparent 50%)",
  },
  emptyChat: {
    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
    height: "100%", minHeight: 200, textAlign: "center",
  },
  emptyChatIcon: { fontSize: "3rem", marginBottom: 16 },
  emptyChatTitle: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.5rem", color: "#6B2D3E", marginBottom: 8,
  },
  emptyChatSub: { fontSize: "0.85rem", color: "#8B7D76" },
  dateDivider: {
    display: "flex", alignItems: "center", justifyContent: "center",
    margin: "20px 0",
  },
  dateDividerText: {
    background: "rgba(107,45,62,0.1)", color: "#6B2D3E",
    padding: "4px 14px", borderRadius: 50, fontSize: "0.72rem", fontWeight: 600,
  },
  msgRow: {
    display: "flex", alignItems: "flex-end", gap: 8, marginBottom: 8,
  },
  msgAvatar: {
    width: 30, height: 30, borderRadius: "50%",
    background: "linear-gradient(135deg, #E8C4B4, #C97D68)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "0.8rem", fontWeight: 600, color: "white",
    flexShrink: 0,
  },
  bubble: {
    maxWidth: "62%", padding: "10px 14px",
    borderRadius: 18, wordBreak: "break-word",
  },
  bubbleSelf: {
    background: "linear-gradient(135deg, #6B2D3E, #8B3A4E)",
    color: "white",
    borderBottomRightRadius: 4,
    boxShadow: "0 2px 8px rgba(107,45,62,0.25)",
  },
  bubbleOther: {
    background: "white",
    color: "#2C2420",
    borderBottomLeftRadius: 4,
    border: "1px solid #E8DDD6",
    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
  },
  msgText: { fontSize: "0.9rem", lineHeight: 1.5 },
  msgTime: { fontSize: "0.68rem", opacity: 0.65, marginTop: 4 },
  checkmark: { color: "#E5C97A" },
  inputArea: {
    padding: "16px 28px 20px",
    background: "white",
    borderTop: "1px solid #E8DDD6",
    flexShrink: 0,
  },
  inputWrap: { display: "flex", gap: 10, alignItems: "flex-end" },
  textarea: {
    flex: 1, padding: "12px 18px",
    border: "1.5px solid #E8DDD6", borderRadius: 24,
    fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem",
    color: "#2C2420", background: "#FAF6F0",
    resize: "none", outline: "none",
    transition: "border-color 0.2s",
    lineHeight: 1.5,
  },
  sendBtn: {
    width: 46, height: 46, borderRadius: "50%",
    background: "linear-gradient(135deg, #6B2D3E, #A05A48)",
    color: "white", border: "none",
    fontSize: "1.1rem", cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center",
    boxShadow: "0 4px 12px rgba(107,45,62,0.3)",
    flexShrink: 0, transition: "all 0.2s",
  },
  inputHint: { fontSize: "0.72rem", color: "#8B7D76", marginTop: 6, textAlign: "center" },
};
