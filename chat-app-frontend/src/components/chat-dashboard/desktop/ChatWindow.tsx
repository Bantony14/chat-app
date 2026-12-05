import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Phone,
  Video,
  MoreVertical,
  Send,
  Smile,
  Paperclip,
  ArrowLeft,
  CheckCheck,
} from "lucide-react";

import { get_message, send_message } from "../../../Api/chatAxios";
import { useUser } from "../../../context/UserContext";
import { useSocket } from "../../../context/SocketProvider";

// ================= TYPES =================

type Message = {
  sender_id: string;
  message: string;
  created_at: string;
  seen: boolean;
  seen_at: string | null;
};

type ChatWindowProps = {
  chatId: string;
};

// ================= CHAT WINDOW =================

function ChatWindow({ chat }: ChatWindowProps) {
  const { user } = useUser();
  const { socket } = useSocket();

  const [messages, setMessages] = useState<Message[]>([]);
  const [typeMessage, setTypeMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ================= FETCH MESSAGES =================

  useEffect(() => {
    let isMounted = true;

    const fetchMessages = async () => {
      try {
        setIsLoading(true);
        setMessages([]);

        const response = await get_message(chat.chat_id, user?.id);

        if (isMounted && response.data.success) {
          setMessages(response.data.allMsg || []);
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    if (chat.chat_id && user?.id) {
      fetchMessages();
    }

    return () => {
      isMounted = false;
    };
  }, [chat, user?.id]);

  // ================= SCROLL TO LATEST MESSAGE =================

  useEffect(() => {
    if (!isLoading) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [messages, isLoading]);

  // ================= Heading for chat ==========================

  const getDateKey = (dateString: string) => {
    const date = new Date(dateString);

    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  };

  const getDateLabel = (dateString: string) => {
    const date = new Date(dateString);

    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (getDateKey(dateString) === getDateKey(today.toISOString())) {
      return "TODAY";
    }

    if (getDateKey(dateString) === getDateKey(yesterday.toISOString())) {
      return "YESTERDAY";
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // ================= SEND MESSAGE (UI ONLY) =================

  const handleSendMessage = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const newMessage = {
      created_at: new Date().toISOString(),
      message: typeMessage,
      seen: false,
      seen_at: new Date().toISOString(),
      sender_id: user?.id,
    };

    if (isSending) return;

    const trimmedMessage = typeMessage.trim();

    if (!trimmedMessage || !chat?.user_id || !user?.id) return;

    try {
      setIsSending(true);

      const response = await send_message(chat.user_id, trimmedMessage);

      if (response.data.success) {
        setTypeMessage("");
        setMessages((prev) => [...prev, newMessage]);
      }
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsSending(false);
    }
  };

  // ===================== getting message from socket Which is live messaging ===================
  useEffect(() => {
    const handleMessage = (data) => {
      console.log("socket receiver on start ");
      setMessages((prev) => [...prev, data]);
      console.log("socket message : ", data);
    };

    socket.on("receiveMessage", handleMessage);

    return () => {
      socket.off("recieveMessage", handleMessage);
    };
  }, []);
  // ================= FORMAT TIME =================

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <section className="flex-1 min-w-0 h-full bg-[#FFF9EF] flex flex-col">
      {/* ================= CHAT HEADER ================= */}

      <header className="h-[76px] shrink-0 px-4 md:px-6 flex items-center justify-between border-b-[3px] border-black bg-white">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label="Back to chats"
            className="md:hidden shrink-0 p-2 hover:bg-[#FFF9EF] rounded-lg"
          >
            <ArrowLeft size={22} strokeWidth={2.5} />
          </button>

          <div className="relative shrink-0">
            <img
              src={chat.avatar_secure_id}
              alt="Friend"
              className="w-11 h-11 rounded-full border-2 border-black object-cover"
            />

            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#C5F46A] border-2 border-black rounded-full" />
          </div>

          <div className="min-w-0">
            <h2 className="font-black text-base md:text-lg truncate">
              {chat.fullname}
            </h2>
            {/* <p className="text-xs font-semibold text-green-700">Online</p> */}
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-3">
          {/* <button
            type="button"
            aria-label="Voice call"
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-[#C5F46A] transition-colors"
          >
            <Phone size={20} />
          </button> */}

          {/* <button
            type="button"
            aria-label="Video call"
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-[#B69AFF] transition-colors"
          >
            <Video size={21} />
          </button> */}

          <button
            type="button"
            aria-label="More options"
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors"
          >
            <MoreVertical size={21} />
          </button>
        </div>
      </header>

      {/* ================= MESSAGE AREA ================= */}

      <div className="flex-1 min-h-0 overflow-y-auto chat-scrollbar px-4 md:px-8 py-6">
        <div className="max-w-4xl mx-auto space-y-5">
          {isLoading
            ? Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className={`flex ${
                    index % 2 === 0 ? "justify-start" : "justify-end"
                  }`}
                >
                  <div
                    className={`h-12 rounded-2xl animate-pulse border-2 border-black/10 ${
                      index % 2 === 0 ? "w-48 bg-white" : "w-56 bg-[#C5F46A]/50"
                    }`}
                  />
                </div>
              ))
            : messages.map((msg, index) => {
                const isMine = msg.sender_id === user?.id;

                const currentDate = getDateKey(msg.created_at);

                const previousDate =
                  index > 0 ? getDateKey(messages[index - 1].created_at) : null;

                const showDate = currentDate !== previousDate;

                return (
                  <div key={`${msg.sender_id}-${msg.created_at}-${index}`}>
                    {showDate && (
                      <div className="flex items-center justify-center py-3">
                        <span className="bg-white border-2 border-black rounded-full px-4 py-1 text-xs font-black shadow-[2px_2px_0px_#000]">
                          {getDateLabel(msg.created_at)}
                        </span>
                      </div>
                    )}

                    <div
                      className={`flex ${
                        isMine ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[70%] flex flex-col ${
                          isMine ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`px-4 py-3 border-2 border-black rounded-2xl text-sm sm:text-base font-medium leading-relaxed break-words ${
                            isMine
                              ? "bg-[#C5F46A] rounded-br-sm shadow-[3px_3px_0px_#000]"
                              : "bg-white rounded-bl-sm shadow-[3px_3px_0px_#000]"
                          }`}
                        >
                          {msg.message}
                        </div>

                        <div className="flex items-center gap-1 mt-2 px-1">
                          <span className="text-[11px] font-semibold text-gray-500">
                            {formatTime(msg.created_at)}
                          </span>

                          {isMine && (
                            <CheckCheck
                              size={15}
                              className={
                                msg.seen ? "text-blue-600" : "text-gray-400"
                              }
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* ================= MESSAGE INPUT ================= */}

      <footer className="shrink-0 border-t-[3px] border-black bg-white px-3 md:px-6 py-4">
        <form
          onSubmit={handleSendMessage}
          className="max-w-4xl mx-auto flex items-center gap-2 sm:gap-3"
        >
          <div className="hidden sm:flex w-11 h-11 shrink-0 items-center justify-center rounded-xl hover:bg-gray-100">
            <Paperclip size={21} />
          </div>

          <div className="flex-1 min-w-0 relative">
            <input
              type="text"
              value={typeMessage}
              onChange={(e) => setTypeMessage(e.target.value)}
              placeholder="Write a message..."
              className="w-full h-12 sm:h-14 bg-[#FFF9EF] border-2 border-black rounded-xl px-4 pr-11 text-sm sm:text-base font-medium outline-none shadow-[3px_3px_0px_#000] focus:shadow-[1px_1px_0px_#000] transition-all"
            />

            <Smile
              size={21}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
            />
          </div>

          <button
            type="submit"
            disabled={!typeMessage.trim()}
            aria-label="Send message"
            className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 flex items-center justify-center bg-[#C5F46A] border-[2px] border-black rounded-xl shadow-[3px_3px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0px_#000] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Send size={21} strokeWidth={2.5} />
          </button>
        </form>
      </footer>
    </section>
  );
}

export default ChatWindow;
