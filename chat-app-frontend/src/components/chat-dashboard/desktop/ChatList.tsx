import { useMemo, useState } from "react";
import { Search, Plus, MoreHorizontal, MessageCircle } from "lucide-react";

export type ChatUser = {
  user_id: string;
  fullname: string;
  username: string;
  avatar_secure_id: string | null;
  message: string;
  created_at: string;
  unread_count: number | string;
};

type ChatListProps = {
  chatList: ChatUser[];
};

function ChatList({
  chatList,
  setChatWindowUser,
  setChatWindowTrigger,
}: ChatListProps) {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "unread">("all");
  const [selectedChat, setSelectedChat] = useState<string | null>(null);

  console.log("chatlouist:", chatList);

  const filteredChats = useMemo(() => {
    return chatList.filter((chat) => {
      const matchesSearch =
        chat.fullname.toLowerCase().includes(search.toLowerCase()) ||
        chat.username.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "all" || Number(chat.unread_count) > 0;

      return matchesSearch && matchesFilter;
    });
  }, [chatList, search, activeFilter]);

  return (
    <section className="w-full md:w-[320px] lg:w-[350px] h-full shrink-0 bg-[#FFF9EF] border-r-[3px] border-black flex flex-col">
      {/* HEADER */}

      <div className="px-5 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-3xl font-black tracking-tight">Messages</h2>

            <p className="text-sm text-gray-600 font-medium mt-1">
              Your conversations
            </p>
          </div>

          <button
            type="button"
            aria-label="New message"
            className="w-11 h-11 bg-[#C5F46A] border-[2px] border-black rounded-xl shadow-[3px_3px_0px_#000] flex items-center justify-center hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0px_#000] transition-all"
          >
            <Plus size={23} strokeWidth={3} />
          </button>
        </div>

        {/* SEARCH */}

        <div className="relative">
          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="w-full h-12 bg-white border-2 border-black rounded-xl pl-11 pr-4 font-medium text-sm outline-none shadow-[3px_3px_0px_#000] focus:shadow-[1px_1px_0px_#000] transition-all"
          />
        </div>

        {/* FILTERS */}

        <div className="flex items-center gap-3 mt-5">
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            className={`px-5 py-2 rounded-full border-2 border-black text-sm font-black transition-all ${
              activeFilter === "all"
                ? "bg-[#C5F46A] shadow-[3px_3px_0px_#000]"
                : "bg-white"
            }`}
          >
            All
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter("unread")}
            className={`px-5 py-2 rounded-full border-2 border-black text-sm font-black transition-all ${
              activeFilter === "unread"
                ? "bg-[#B69AFF] shadow-[3px_3px_0px_#000]"
                : "bg-white"
            }`}
          >
            Unread
          </button>
        </div>
      </div>

      {/* CONVERSATION LIST */}

      <div className="flex-1 min-h-0 overflow-y-auto chat-scrollbar px-3 pb-4">
        <div className="flex items-center justify-between px-2 py-3">
          <p className="text-xs font-black uppercase tracking-[2px] text-gray-500">
            Recent Chats
          </p>

          <button
            type="button"
            aria-label="More chat options"
            className="text-gray-500 hover:text-black"
          >
            <MoreHorizontal size={22} />
          </button>
        </div>

        {filteredChats.length > 0 ? (
          <div className="space-y-2">
            {filteredChats.map((chat) => {
              const isActive = selectedChat === chat.user_id;
              const unread = Number(chat.unread_count);

              const chatTime = new Date(chat.created_at).toLocaleTimeString(
                "en-IN",
                {
                  hour: "2-digit",
                  minute: "2-digit",
                },
              );

              return (
                <button
                  key={chat.user_id}
                  type="button"
                  onClick={() => {
                    setSelectedChat(chat.user_id);
                    setChatWindowUser(chat);
                    setChatWindowTrigger((prev) => !prev);
                  }}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                    isActive
                      ? "bg-[#C5F46A] border-black shadow-[4px_4px_0px_#000]"
                      : "border-transparent hover:bg-white hover:border-black"
                  }`}
                >
                  {/* AVATAR */}

                  <div className="relative shrink-0">
                    <img
                      src="https://i.pravatar.cc/150?img=12"
                      alt={chat.fullname}
                      className="w-12 h-12 rounded-full border-2 border-black object-cover"
                    />
                  </div>

                  {/* CHAT DETAILS */}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-black text-sm truncate">
                        {chat.fullname}
                      </h3>

                      <span className="text-[10px] font-bold text-gray-600 shrink-0">
                        {chatTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-1">
                      <p className="text-xs text-gray-700 truncate">
                        {chat.message}
                      </p>

                      {unread > 0 && (
                        <span className="w-5 h-5 shrink-0 bg-[#FF806B] border border-black rounded-full flex items-center justify-center text-[10px] font-black">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <MessageCircle size={35} className="text-gray-400 mb-3" />

            <p className="font-black">No conversations found</p>

            <p className="text-xs text-gray-500 mt-1">Try another search.</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default ChatList;
