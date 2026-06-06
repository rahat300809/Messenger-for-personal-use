module.exports = {
  newLayout: `  return (
    <div className="h-screen w-screen flex bg-purple-50 justify-center items-center overflow-hidden font-sans text-gray-900">
      
      {/* Toast Notifications */}
      <div className="absolute top-6 right-6 z-50 flex flex-col gap-3">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white border border-gray-100 p-4 rounded-2xl shadow-xl flex items-start gap-4 cursor-pointer"
              onClick={() => {
                 const chat = chats.find(c => c.id === toast.chatId);
                 if (chat) setSelectedChat(chat);
                 setToasts(prev => prev.filter(t => t.id !== toast.id));
              }}
            >
              <div className="bg-purple-100 p-2 rounded-xl text-purple-600 flex-shrink-0">
                <Bell size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-gray-900 truncate">{toast.title}</h4>
                <p className="text-xs text-gray-500 truncate mt-0.5">{toast.body}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Main App Container */}
      <div className="bg-white flex w-full max-w-6xl h-full md:h-[90vh] md:rounded-[40px] shadow-2xl overflow-hidden relative border border-gray-100">
        
        {/* LEFT SIDEBAR */}
        <div className={\`flex-shrink-0 w-full md:w-[380px] flex flex-col border-r border-gray-100 bg-white \${selectedChat && isMobileView ? 'hidden' : 'flex'}\`}>
          
          {/* Header */}
          <div className="p-6 pb-2 flex justify-between items-center">
            <h1 className="text-2xl font-bold tracking-tight">Chatbox</h1>
            <div className="flex items-center gap-4">
              <button className="text-gray-400 hover:text-purple-600 transition-colors" onClick={() => setActiveTab(activeTab === 'search' ? 'chats' : 'search')}><Search size={22} /></button>
              <button className="text-gray-400 hover:text-purple-600 transition-colors" onClick={() => setIsGroupModalOpen(true)}><MessageCircle size={22} /></button>
              <button className="text-gray-400 hover:text-red-500 transition-colors" onClick={logout}><LogOut size={22} /></button>
            </div>
          </div>

          {/* Search Input */}
          <AnimatePresence>
            {activeTab === 'search' && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="px-6 pb-4 overflow-hidden">
                <div className="bg-gray-50 rounded-2xl flex items-center px-4 py-3 border border-gray-100 focus-within:border-purple-600 transition-colors">
                  <input type="text" placeholder="Search accounts..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="bg-transparent w-full outline-none text-sm" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Users */}
          {activeTab === 'chats' && (
            <div className="px-6 py-4 border-b border-gray-50">
              <div className="flex gap-5 overflow-x-auto custom-scrollbar pb-2">
                <div className="flex flex-col items-center gap-2 min-w-[56px] cursor-pointer">
                  <div className="w-14 h-14 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:text-purple-600 hover:border-purple-600 transition-colors">
                    <Plus size={24} />
                  </div>
                  <span className="text-[11px] text-gray-500 font-medium">Add Story</span>
                </div>
                <div className="flex flex-col items-center gap-2 min-w-[56px]">
                  <div className="w-14 h-14 rounded-full border-[3px] border-purple-600 p-0.5">
                    <div className="w-full h-full rounded-full bg-purple-100 flex items-center justify-center overflow-hidden">
                      {user.photoURL ? <img src={user.photoURL} alt="" className="w-full h-full object-cover" /> : <UserIcon size={20} className="text-purple-600"/>}
                    </div>
                  </div>
                  <span className="text-[11px] text-gray-900 font-bold truncate w-full text-center">You</span>
                </div>
              </div>
            </div>
          )}

          {/* Chats List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="px-6 pt-5 pb-3">
              <h2 className="text-base font-bold text-gray-900">Chats</h2>
            </div>
            
            {activeTab === 'search' ? (
              <div className="px-3">
                {searchResults.map(u => (
                  <button key={u.uid} onClick={() => startChat(u)} className="w-full flex items-center gap-4 p-3 hover:bg-gray-50 rounded-2xl transition-colors text-left mb-1">
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {u.photoURL ? <img src={u.photoURL} alt="" className="w-full h-full object-cover" /> : <UserIcon className="text-gray-400" size={20} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[15px] text-gray-900 truncate">{u.displayName}</p>
                      <p className="text-xs text-gray-500 truncate">{u.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-3">
                {chats.map(chat => {
                  const isSelected = selectedChat?.id === chat.id;
                  const hasUnread = false; 
                  
                  return (
                    <button 
                      key={chat.id} 
                      onClick={() => setSelectedChat(chat)}
                      className={\`w-full flex items-center gap-4 p-3 rounded-2xl transition-colors text-left mb-1 \${isSelected ? 'bg-purple-50' : 'hover:bg-gray-50'}\`}
                    >
                      <div className="relative">
                        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                          {chat.photoURL ? <img src={chat.photoURL} referrerPolicy="no-referrer" alt="" className="w-full h-full object-cover" /> : <Users size={20} className="text-gray-400" />}
                        </div>
                        {hasUnread && <div className="absolute top-0 right-0 w-3 h-3 bg-purple-600 rounded-full border-2 border-white"></div>}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="flex justify-between items-center mb-0.5">
                          <p className="font-bold text-[15px] text-gray-900 truncate">{chat.displayName}</p>
                          <span className="text-[11px] text-gray-400 whitespace-nowrap ml-2">{formatChatTime(chat.lastMessage?.timestamp)}</span>
                        </div>
                        <p className={\`text-[13px] truncate \${hasUnread ? 'text-gray-900 font-semibold' : 'text-gray-500'}\`}>
                          {chat.lastMessage?.text || 'Started a chat'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL - CHAT WINDOW */}
        <div className={\`flex-1 flex flex-col bg-white relative \${!selectedChat && isMobileView ? 'hidden' : 'flex'}\`}>
          {selectedChat ? (
            <>
              {/* Header */}
              <div className="h-20 px-8 border-b border-gray-100 flex items-center justify-between bg-white z-10 flex-shrink-0">
                <div className="flex items-center gap-4">
                  {isMobileView && (
                    <button onClick={() => setSelectedChat(null)} className="text-gray-400 hover:text-gray-900">
                      <ArrowLeft size={24} />
                    </button>
                  )}
                  <div className="w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {selectedChat.photoURL ? <img src={selectedChat.photoURL} alt="" className="w-full h-full object-cover" /> : <Users size={20} className="text-gray-400" />}
                  </div>
                  <div>
                    <h2 className="font-bold text-gray-900 text-lg leading-tight">{selectedChat.displayName}</h2>
                    <p className="text-xs text-green-500 font-medium">Online</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={handleDeleteChat} className="p-2 text-gray-400 hover:text-red-500 transition-colors" title="Delete Chat">
                    <Trash2 size={22} />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-gray-900 transition-colors">
                    <MoreVertical size={22} />
                  </button>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto px-8 py-6 flex flex-col gap-6 custom-scrollbar bg-white">
                {messages.map((msg) => {
                  const isMe = msg.senderId === user.uid;
                  return (
                    <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={\`flex \${isMe ? 'justify-end' : 'justify-start'} group\`}>
                      {isMe && (
                        <button onClick={() => handleDeleteMessage(msg.id)} className="opacity-0 group-hover:opacity-100 p-2 text-red-400 hover:text-red-600 transition-all self-center mr-2">
                          <Trash2 size={16} />
                        </button>
                      )}
                      <div className={\`
                        max-w-[75%] p-4
                        \${isMe ? 'bg-purple-600 text-white rounded-2xl rounded-tr-sm shadow-md' : 'bg-gray-50 text-gray-900 rounded-2xl rounded-tl-sm'}
                      \`}>
                        <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </motion.div>
                  );
                })}
                
                {/* Live Typing Indicator */}
                <AnimatePresence>
                  {currentActiveChat?.draftMessages && Object.entries(currentActiveChat.draftMessages).some(([id, draft]) => draft && id !== user?.uid) && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex justify-start">
                      <div className="bg-gray-800 text-white rounded-[24px] rounded-tl-sm px-5 py-4 flex flex-col items-start gap-2 max-w-[75%] shadow-lg">
                        <div className="flex items-center gap-1.5">
                          <motion.div className="w-2 h-2 bg-[#38bdf8] rounded-full" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} />
                          <motion.div className="w-2 h-2 bg-[#38bdf8] rounded-full" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.15 }} />
                          <motion.div className="w-2 h-2 bg-[#38bdf8] rounded-full" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.3 }} />
                        </div>
                        <p className="text-[14px] leading-relaxed whitespace-pre-wrap opacity-90">
                          {Object.entries(currentActiveChat.draftMessages).find(([id, draft]) => draft && id !== user?.uid)?.[1]}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-6 bg-white flex-shrink-0">
                <form onSubmit={handleSendMessage} className="flex items-center gap-4">
                  <div className="flex items-center bg-gray-50 rounded-full px-5 py-3 border border-gray-100 flex-1 focus-within:border-purple-600 transition-colors">
                    <button type="button" className="text-gray-400 hover:text-purple-600 transition-colors pr-3">
                      <Plus size={22} />
                    </button>
                    <input 
                      name="message"
                      autoComplete="off"
                      onChange={handleTyping}
                      placeholder="Write a message..."
                      className="flex-1 bg-transparent border-none text-[15px] outline-none text-gray-900"
                    />
                  </div>
                  <button type="submit" className="w-12 h-12 bg-purple-600 hover:bg-purple-700 rounded-full flex items-center justify-center transition-all flex-shrink-0 shadow-lg shadow-purple-600/30">
                    <Send size={18} fill="currentColor" className="text-white transform rotate-90 ml-1" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-white">
               <div className="bg-purple-50 p-6 rounded-full mb-6">
                  <MessageCircle size={48} className="text-purple-600" />
               </div>
               <h2 className="text-xl font-bold text-gray-900 mb-2">Welcome to Chatbox</h2>
               <p className="text-sm text-center max-w-xs">Select a conversation or find a friend to start messaging.</p>
            </div>
          )}
        </div>

        {/* Create Group Modal */}
        <AnimatePresence>
          {isGroupModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => setIsGroupModalOpen(false)}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white border border-gray-100 rounded-[32px] p-6 w-full max-w-md shadow-2xl relative z-10 flex flex-col max-h-[85vh]"
              >
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Create Group</h2>
                  <button onClick={() => setIsGroupModalOpen(false)} className="text-gray-400 hover:text-gray-900">
                    <X size={20} />
                  </button>
                </div>
                
                <div className="mb-4">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Group Name</label>
                  <input 
                    type="text" 
                    value={groupName}
                    onChange={e => setGroupName(e.target.value)}
                    placeholder="e.g. Weekend Vibes"
                    className="w-full bg-gray-100 border border-gray-200 rounded-2xl px-4 py-3 text-gray-900 outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600 transition-all"
                  />
                </div>

                <div className="mb-4">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Add Participants</label>
                  <div className="bg-gray-100 border border-gray-200 rounded-2xl flex items-center px-4 py-2 focus-within:border-purple-600 transition-all">
                    <Search size={18} className="text-gray-500 mr-2" />
                    <input 
                      type="text" 
                      value={groupSearchQuery}
                      onChange={e => setGroupSearchQuery(e.target.value)}
                      placeholder="Search by name or email..."
                      className="w-full bg-transparent border-none outline-none text-gray-900 text-sm py-1"
                    />
                  </div>
                </div>

                {groupParticipants.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {groupParticipants.map(p => (
                      <div key={p.uid} className="bg-purple-100 border border-purple-200 text-purple-600 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2">
                        {p.displayName}
                        <button onClick={() => setGroupParticipants(prev => prev.filter(u => u.uid !== p.uid))} className="hover:text-purple-800">
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex-1 overflow-y-auto custom-scrollbar min-h-[150px] mb-6">
                  {groupSearchResults.map(u => (
                    <button 
                      key={u.uid}
                      onClick={() => setGroupParticipants(prev => [...prev, u])}
                      className="w-full flex items-center gap-3 p-2 hover:bg-gray-100 rounded-xl transition-all text-left"
                    >
                      <div className="w-10 h-10 rounded-xl bg-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {u.photoURL ? <img src={u.photoURL} alt="" className="w-full h-full object-cover" /> : <UserIcon className="text-gray-400" size={16} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{u.displayName}</p>
                        <p className="text-[10px] text-gray-500 truncate">{u.email}</p>
                      </div>
                      <Plus size={18} className="text-purple-600" />
                    </button>
                  ))}
                </div>

                <button 
                  onClick={createGroup}
                  disabled={!groupName.trim() || groupParticipants.length === 0}
                  className="w-full py-4 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 disabled:text-gray-500 text-white rounded-2xl font-bold transition-all shadow-lg shadow-purple-600/20"
                >
                  Create Group
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
export default App;
`
};
