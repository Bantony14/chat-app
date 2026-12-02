import { motion } from "motion/react";
import { MessageCircle } from "lucide-react";

const FullScreenLoader = () => {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#FFF9EF] px-4">
      <div className="w-full max-w-sm rounded-3xl border-[3px] border-black bg-white p-8 text-center shadow-[8px_8px_0px_#000]">
        {/* Animated Character */}
        <div className="relative mx-auto mb-8 flex h-36 items-center justify-center">
          {/* Shadow */}
          <motion.div
            className="absolute bottom-1 h-3 w-20 rounded-full bg-black/15"
            animate={{ scaleX: [1, 0.7, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />

          {/* Character */}
          <motion.div
            className="relative z-10 flex h-24 w-24 items-center justify-center rounded-[38%] border-[3px] border-black bg-[#C5F46A] shadow-[5px_5px_0px_#000]"
            animate={{
              y: [0, -15, 0],
              rotate: [-5, 5, -5],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Eyes */}
            <div className="absolute top-8 flex gap-5">
              {[1, 2].map((eye) => (
                <motion.div
                  key={eye}
                  className="h-3 w-3 rounded-full bg-black"
                  animate={{ scaleY: [1, 1, 0.1, 1] }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    times: [0, 0.85, 0.9, 1],
                  }}
                />
              ))}
            </div>

            {/* Mouth */}
            <div className="absolute bottom-6 h-3 w-5 rounded-b-full border-b-[3px] border-black" />

            {/* Cheeks */}
            <div className="absolute bottom-8 left-3 h-2 w-3 rounded-full bg-pink-400" />
            <div className="absolute bottom-8 right-3 h-2 w-3 rounded-full bg-pink-400" />

            {/* Left Hand */}
            <motion.div
              className="absolute -left-5 top-10 h-7 w-4 rounded-full border-[2px] border-black bg-[#C5F46A]"
              animate={{ rotate: [0, -35, 0] }}
              transition={{ duration: 0.7, repeat: Infinity }}
            />

            {/* Right Hand */}
            <motion.div
              className="absolute -right-5 top-10 h-7 w-4 rounded-full border-[2px] border-black bg-[#C5F46A]"
              animate={{ rotate: [0, 35, 0] }}
              transition={{ duration: 0.7, repeat: Infinity }}
            />
          </motion.div>
        </div>

        {/* Heading */}
        <h2 className="text-2xl font-black tracking-tight text-black">
          WAIT A SEC!
        </h2>

        <p className="mt-2 text-sm font-semibold text-gray-600">
          Our little monster is fetching your chats...
        </p>

        {/* Animated Loading Dots */}
        <div className="mt-6 flex items-center justify-center gap-2">
          {[0, 1, 2].map((dot) => (
            <motion.div
              key={dot}
              className="h-3 w-3 rounded-full border-2 border-black bg-[#C5F46A]"
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: dot * 0.15,
              }}
            />
          ))}
        </div>

        {/* Bottom Label */}
        <div className="mt-7 inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#C5F46A] px-4 py-2 shadow-[3px_3px_0px_#000]">
          <MessageCircle size={15} />
          <span className="text-xs font-black tracking-wider">
            CHATTY IS WORKING
          </span>
        </div>
      </div>
    </div>
  );
};

export default FullScreenLoader;
