import ChatWindow from "../components/chat-dashboard/desktop/ChatWindow";
import ChatList, {
  type ChatUser,
} from "../components/chat-dashboard/desktop/ChatList";
import Sidebar from "../components/chat-dashboard/desktop/Sidebar";
import MobileChatList from "../components/chat-dashboard/mobile/MobileChatList";
import MobileBottomNav from "../components/chat-dashboard/mobile/MobileBottomNav";
import MobileChatWindow from "../components/chat-dashboard/mobile/MobileChatWindow";
import MobileHeader from "../components/chat-dashboard/mobile/MobileHeader";

import { useEffect, useState } from "react";
import { useUser } from "../context/UserContext";
import { get_Conversation_List } from "../Api/chatAxios";
import { useToast } from "../context/ToastContext";

function ChatDashboard() {
  const { user } = useUser();

  const [chatList, setChatList] = useState<ChatUser[]>([]);
  const [chatWindowUser, setChatWindowUser] = useState("");

  const { showToast } = useToast();

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const response = await get_Conversation_List(user?.id);

        if (response.data.success) {
          setChatList(response.data.conversationList);
        }
      } catch (error) {
        showToast("Failed to fetch conversations", "error");
      }
    };

    if (user?.id) {
      fetchConversations();
    }
  }, [user?.id]);

  return (
    <main className="h-dvh w-full bg-[#FFF9EF] overflow-hidden">
      {/* DESKTOP + TABLET */}
      <div className="hidden md:flex h-full w-full">
        <Sidebar userDetails={user} />

        <ChatList chatList={chatList} setChatWindowUser={setChatWindowUser} />

        <ChatWindow chat={chatWindowUser} />
      </div>

      {/* MOBILE */}
      <div className="flex md:hidden flex-col h-full w-full bg-[#FFF9EF]">
        {chatList.length === 0 ? (
          <>
            <MobileHeader />

            <main className="flex-1 min-h-0 flex flex-col">
              <MobileChatList
                chatList={chatList}
                onSelectChat={(chatId) => {
                  console.log("Selected chat:", chatId);
                }}
              />

              <MobileBottomNav />
            </main>
          </>
        ) : (
          <main className="flex-1 min-h-0 flex flex-col">
            <MobileChatWindow />
          </main>
        )}
      </div>
    </main>
  );
}

export default ChatDashboard;
