const fs = require('fs');
let c = fs.readFileSync('src/App.tsx', 'utf8');

// Target: the motion.div that wraps each message bubble
const OLD = `                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={\`flex \${isMe ? 'justify-end' : 'justify-start'} group \${ isSameAsNext ? 'mb-0.5' : 'mb-2'}\`}
                      >
                        {/* Delete button for own messages */}
                        {isMe && (
                          <button
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="opacity-0 group-hover:opacity-100 p-1.5 text-red-400 hover:text-red-600 transition-all self-center mr-2 rounded-lg hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                        <div`;

const NEW = `                      {/* Group sender name (only for others' messages in group chats) */}
                      {selectedChat.type === 'group' && !isMe && !isSameAsPrev && (
                        <div className="flex items-center gap-2 mb-1 ml-10">
                          <span className="text-[11px] font-semibold text-gray-500 truncate max-w-[160px]">{msg.senderName || 'Unknown'}</span>
                        </div>
                      )}
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={\`flex \${isMe ? 'justify-end' : 'justify-start'} group \${ isSameAsNext ? 'mb-0.5' : 'mb-2'}\`}
                      >
                        {/* Avatar for group non-self messages, shown only on last in sequence */}
                        {selectedChat.type === 'group' && !isMe && (
                          <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0 self-end mr-2">
                            {!isSameAsNext ? (
                              msg.senderPhotoURL
                                ? <img src={msg.senderPhotoURL} referrerPolicy="no-referrer" alt="" className="w-full h-full object-cover" />
                                : <span className="text-[10px] font-bold text-gray-500">{(msg.senderName || '?')[0].toUpperCase()}</span>
                            ) : (
                              <span className="w-full h-full" /> // spacer
                            )}
                          </div>
                        )}
                        {/* Delete button for own messages */}
                        {isMe && (
                          <button
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="opacity-0 group-hover:opacity-100 p-1.5 text-red-400 hover:text-red-600 transition-all self-center mr-2 rounded-lg hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                        <div`;

if (!c.includes(OLD)) {
  console.log('OLD block not found!');
  process.exit(1);
}

c = c.replace(OLD, NEW);
fs.writeFileSync('src/App.tsx', c);
console.log('Sender info injected into message bubbles!');
