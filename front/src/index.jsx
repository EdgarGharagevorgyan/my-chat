import { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom/client";

function App() {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const ws = useRef(null);

    useEffect(() => {
        ws.current = new WebSocket("ws://192.168.0.107:8080");

        ws.current.onopen = () => console.log("Connected to websocket");
        ws.current.onclose = () => console.log("Disconnected");
        ws.current.onerror = (err) => console.error("WebSocket error:", err);

        ws.current.onmessage = async (event) => {
            const data = event.data;

            if (data instanceof Blob) {
                const text = await data.text();
                setMessages((msgs) => [...msgs, text]);
            } else {
                setMessages((msgs) => [...msgs, data]);
            }
        };

        return () => ws.current.close();
    }, []);

    const sendMessage = () => {
        if (!input.trim()) return;
        ws.current.send(input);
        setMessages((msgs) => [...msgs, `You: ${input}`]);
        setInput("");
    };

    const onKeyPress = (e) => {
        if (e.key === "Enter") {
            sendMessage();
        }
    };

    return (
        <div style={{ maxWidth: 600, margin: "20px auto", fontFamily: "Arial" }}>
            <h2>Local React Chat</h2>
            <div
                style={{
                    border: "1px solid #ccc",
                    height: 400,
                    overflowY: "auto",
                    padding: 10,
                    marginBottom: 10,
                }}
            >
                {messages.map((msg, i) => (
                    <div key={i} style={{ margin: "5px 0" }}>
                        {msg}
                    </div>
                ))}
            </div>
            <input
                style={{ width: "80%", padding: 10 }}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={onKeyPress}
                placeholder="Type a message"
            />
            <button style={{ padding: "10px 20px" }} onClick={sendMessage}>
                Send
            </button>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
