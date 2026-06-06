const fs = require('fs');
let c = fs.readFileSync('src/App.tsx', 'utf8');

// Find the chat list section by markers and replace
const startMarker = '          {/* Chats List */}';
const endMarker = '        </div>\n\n        {/* RIGHT PANEL';

const startIdx = c.indexOf(startMarker);
const endIdx = c.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1) {
  console.log('Markers not found!', { startIdx, endIdx });
  process.exit(1);
}

const newChatList = `          {/* Chats List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="px-6 pt-5 pb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900">{activeTab === 'search' ? 'People' : 'Chats'}</h2>
              {activeTab === 'search' && searchResults.length > 0 && <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{searchResults.length}</span>}
            </div>

            {activeTab === 'search' ? (
              <div className="px-3">
                {searchResults.length === 0 && searchQuery.trim() && (
                  <div className="flex flex-col items-center py-10 text-gray-400">
                    <Search size={32} className="mb-2 opacity-30" />
                    <p className="text-sm">No users found</p>
                    <p className="text-xs mt-1 opacity-70">Try a different name or email</p>
                  </div>
                )}
                {!searchQuery.trim() && (
                  <p className="text-center text-xs text-gray-400 py-6">Type a name or email to find people</p>
                )}
                {searchResults.map(u => (
                  <button key={u.uid} onClick={() => { startChat(u); setActiveTab('chats'); setSearchQuery(''); }} className="w-full flex items-center gap-4 p-3 hover:bg-purple-50 rounded-2xl transition-colors text-left mb-1 group">
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0 ring-2 ring-transparent group-hover:ring-purple-200 transition-all">
                      {u.photoURL ? <img src={u.photoURL} referrerPolicy="no-referrer" alt="" className="w-full h-full object-cover" /> : <UserIcon className="text-gray-400" size={20} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[15px] text-gray-900 truncate">{u.displayName}</p>
                      <p className="text-xs text-gray-400 truncate">{u.email}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <Plus size={16} className="text-purple-600" />
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-3">
                {chatsLoading && chats.length === 0 && Array.from({length: 5}).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 mb-1 animate-pulse">
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 bg-gray-100 rounded-full w-3/5" />
                      <div className="h-3 bg-gray-100 rounded-full w-4/5" />
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full w-8" />
                  </div>
                ))}
                {chats.map(chat => {
                  const isSelected = selectedChat?.id === chat.id;
                  const liveTyping = chat.draftMessages && Object.entries(chat.draftMessages).some(([id, d]) => d && id !== user?.uid);
                  const liveText = liveTyping ? Object.entries(chat.draftMessages).find(([id, d]) => d && id !== user?.uid)?.[1] : null;
                  return (
                    <button
                      key={chat.id}
                      onClick={() => setSelectedChat(chat)}
                      className={\`w-full flex items-center gap-4 p-3 rounded-2xl transition-all text-left mb-1 \${isSelected ? 'bg-purple-50 shadow-sm' : 'hover:bg-gray-50'}\`}
                    >
                      <div className="relative flex-shrink-0">
                        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                          {chat.photoURL ? <img src={chat.photoURL} referrerPolicy="no-referrer" alt="" className="w-full h-full object-cover" /> : <Users size={20} className="text-gray-400" />}
                        </div>
                        {liveTyping && (
                          <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-400 rounded-full border-2 border-white flex items-center justify-center">
                            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="flex justify-between items-center mb-0.5">
                          <p className="font-bold text-[15px] text-gray-900 truncate">{chat.displayName}</p>
                          <span className="text-[11px] text-gray-400 whitespace-nowrap ml-2 flex-shrink-0">{formatChatTime(chat.lastMessage?.timestamp)}</span>
                        </div>
                        {liveText ? (
                          <p className="text-[13px] truncate text-purple-500 font-medium italic">\u270f {liveText}</p>
                        ) : (
                          <p className="text-[13px] truncate text-gray-400">
                            {chat.lastMessage?.senderId === user?.uid ? 'You: ' : ''}{chat.lastMessage?.text || 'Start chatting'}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
                {!chatsLoading && chats.length === 0 && (
                  <div className="flex flex-col items-center py-16 text-gray-400">
                    <MessageCircle size={40} className="mb-3 opacity-20" />
                    <p className="text-sm font-medium">No conversations yet</p>
                    <p className="text-xs mt-1 opacity-70">Search for someone to start chatting</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        `;

const before = c.substring(0, startIdx);
const after = c.substring(endIdx + endMarker.length - 2); // keep the double newline + {/* RIGHT */}
fs.writeFileSync('src/App.tsx', before + newChatList + '{/* RIGHT PANEL' + after);
console.log('Done! File updated.');
