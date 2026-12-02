import { MessageCircle, Sparkles } from "lucide-react";

function NoConversationSelected() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-[#FFF9EF] px-6 text-center">
      <div className="relative mb-6">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-[3px] border-black bg-[#C5F46A] shadow-[6px_6px_0px_#000]">
          <MessageCircle size={42} strokeWidth={2.5} />
        </div>

        <div className="absolute -right-3 -top-3 flex h-9 w-9 items-center justify-center rounded-full border-2 border-black bg-white">
          <Sparkles size={18} />
        </div>
      </div>

      <h2 className="text-2xl font-black text-black">
        No Conversation Selected
      </h2>

      <p className="mt-3 max-w-sm text-sm leading-6 text-gray-600">
        Select a conversation from your chat list to start messaging. Your
        conversations are waiting for you!
      </p>

      <div className="mt-6 rounded-xl border-2 border-black bg-white px-5 py-3 shadow-[3px_3px_0px_#000]">
        <p className="text-sm font-bold text-black">
          Pick a chat and say hello!
        </p>
      </div>
    </div>
  );
}

export default NoConversationSelected;
