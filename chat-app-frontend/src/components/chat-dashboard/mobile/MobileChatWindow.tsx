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

import { get_message } from "../../../Api/chatAxios";
import { useUser } from "../../../context/UserContext";

// ================= TYPES =================

type Message = {
  sender_id: string;
  message: string;
  created_at: string;
  seen: boolean;
  seen_at: string | null;
};

type ChatWindowProps = {
  chat: {
    chat_id: string;
    fullname: string;
    avatar_secure_id: string;
  };
};

// ================= MOBILE CHAT WINDOW =================

function MobileChatWindow({ chat, setChatWindowTrigger }: ChatWindowProps) {
  const { user } = useUser();

  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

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
  }, [chat.chat_id, user?.id]);

  // ================= SCROLL TO LATEST MESSAGE =================

  useEffect(() => {
    if (!isLoading) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [messages, isLoading]);

  // ================= SEND MESSAGE (UI ONLY) =================

  const handleSendMessage = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || !user?.id) return;

    const newMessage: Message = {
      sender_id: user.id,
      message: trimmedMessage,
      created_at: new Date().toISOString(),
      seen: false,
      seen_at: null,
    };

    setMessages((prev) => [...prev, newMessage]);
    setMessage("");
  };

  // ================= FORMAT TIME =================

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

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

  return (
    <section className="flex flex-col flex-1 min-w-0 h-full bg-[#FFF9EF]">
      {/* ================= CHAT HEADER ================= */}

      <header className="h-[76px] shrink-0 flex items-center justify-between px-4 md:px-6 bg-white border-b-[3px] border-black">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label="Back to chats"
            className="md:hidden w-9 h-9 shrink-0 flex items-center justify-center border-2 border-black rounded-lg hover:bg-[#C5F46A] transition-colors"
            onClick={() => {
              setChatWindowTrigger((prev) => !prev);
            }}
          >
            <ArrowLeft size={20} />
          </button>

          <div className="relative shrink-0">
            <img
              src={chat.avatar_secure_id}
              alt={chat.fullname}
              className="w-11 h-11 rounded-full border-2 border-black object-cover"
            />

            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-[#C5F46A] border-2 border-black" />
          </div>

          <div className="min-w-0">
            <h2 className="font-black text-sm md:text-base truncate">
              {chat.fullname}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-label="Voice call"
            className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-lg border-2 border-black bg-[#C5F46A] hover:shadow-[2px_2px_0px_#000] transition-all"
          >
            <Phone size={18} />
          </button>

          <button
            type="button"
            aria-label="Video call"
            className="w-9 h-9 md:w-10 md:h-10 hidden sm:flex items-center justify-center rounded-lg border-2 border-black bg-[#B69AFF] hover:shadow-[2px_2px_0px_#000] transition-all"
          >
            <Video size={18} />
          </button>

          <button
            type="button"
            aria-label="More options"
            className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-lg border-2 border-black hover:bg-[#FFF9EF] transition-colors"
          >
            <MoreVertical size={20} />
          </button>
        </div>
      </header>

      {/* ================= MESSAGE AREA ================= */}

      <main className="flex-1 min-h-0 overflow-y-auto chat-scrollbar px-4 md:px-8 py-6">
        <div className="max-w-4xl mx-auto flex flex-col gap-5">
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
                  <div
                    key={`${msg.sender_id}-${msg.created_at}-${index}`}
                    className="flex flex-col gap-5"
                  >
                    {showDate && (
                      <div className="flex items-center justify-center">
                        <span className="px-4 py-1.5 bg-white border-2 border-black rounded-full text-[10px] font-black tracking-wider">
                          {getDateLabel(msg.created_at)}
                        </span>
                      </div>
                    )}

                    <div
                      className={`flex ${
                        isMine ? "justify-end" : "justify-start"
                      }`}
                    >
                      {!isMine && (
                        <div className="flex items-end gap-2 max-w-[85%] md:max-w-[70%]">
                          <img
                            src={chat.avatar_secure_id}
                            alt=""
                            className="w-7 h-7 rounded-full border-2 border-black object-cover shrink-0"
                          />

                          <div>
                            <div className="bg-white border-2 border-black rounded-2xl rounded-bl-sm px-4 py-3 shadow-[3px_3px_0px_#000]">
                              <p className="text-sm font-medium leading-relaxed break-words">
                                {msg.message}
                              </p>
                            </div>

                            <p className="text-[10px] font-semibold text-gray-500 mt-2 ml-1">
                              {formatTime(msg.created_at)}
                            </p>
                          </div>
                        </div>
                      )}

                      {isMine && (
                        <div className="max-w-[85%] md:max-w-[70%]">
                          <div className="bg-[#C5F46A] border-2 border-black rounded-2xl rounded-br-sm px-4 py-3 shadow-[3px_3px_0px_#000]">
                            <p className="text-sm font-semibold leading-relaxed break-words">
                              {msg.message}
                            </p>
                          </div>

                          <div className="flex items-center justify-end gap-1 mt-2 mr-1">
                            <span className="text-[10px] font-semibold text-gray-500">
                              {formatTime(msg.created_at)}
                            </span>

                            <CheckCheck
                              size={14}
                              className={
                                msg.seen ? "text-blue-600" : "text-gray-400"
                              }
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* ================= MESSAGE COMPOSER ================= */}

      <footer className="shrink-0 bg-white border-t-[3px] border-black px-3 md:px-6 py-3">
        <form
          onSubmit={handleSendMessage}
          className="max-w-4xl mx-auto flex items-center gap-2 md:gap-3"
        >
          <button
            type="button"
            aria-label="Attach file"
            className="w-10 h-10 shrink-0 flex items-center justify-center rounded-xl border-2 border-black hover:bg-[#B69AFF] transition-colors"
          >
            <Paperclip size={19} />
          </button>

          <div className="flex-1 min-w-0 flex items-center gap-2 px-3 bg-[#FFF9EF] border-2 border-black rounded-xl h-11">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a message..."
              className="w-full min-w-0 bg-transparent outline-none text-sm font-medium placeholder:text-gray-500"
            />

            <button
              type="button"
              aria-label="Emoji"
              className="shrink-0 text-gray-500 hover:text-black"
            >
              <Smile size={20} />
            </button>
          </div>

          <button
            type="submit"
            disabled={!message.trim()}
            aria-label="Send message"
            className="w-11 h-11 shrink-0 flex items-center justify-center bg-[#C5F46A] border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Send size={19} strokeWidth={2.5} />
          </button>
        </form>
      </footer>
    </section>
  );
}

export default MobileChatWindow;
