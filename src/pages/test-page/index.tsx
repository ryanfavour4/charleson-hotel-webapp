const ChatPage = () => {
  return (
    <div className="flex h-dvh flex-col bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white p-4">
        <h1 className="text-lg font-semibold">Chat</h1>
      </header>

      {/* Scrollable Message Area */}
      <main className="flex-1 space-y-4 overflow-y-auto p-4">
        <div className="ml-auto max-w-[80%] self-end rounded-lg bg-blue-500 p-3 text-white">
          Hello! This is a message.
        </div>
        <div className="max-w-[80%] rounded-lg bg-gray-200 p-3">
          Hey there! The input stays at the bottom.
        </div>
      </main>

      {/* Fixed Input Area */}
      <footer className="border-t border-gray-200 bg-white p-4">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Message..."
            className="flex-1 rounded-full border p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button className="rounded-full bg-blue-600 px-4 py-2 font-medium text-white">
            Send
          </button>
        </div>
      </footer>
    </div>
  );
};

export default ChatPage;
