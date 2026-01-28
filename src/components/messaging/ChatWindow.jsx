import React, { useEffect, useState, useRef } from 'react'
import { messagingService } from '../../services/services'

export default function ChatWindow({ chat, onClose }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const listRef = useRef(null)

  useEffect(() => {
    if (!chat) return
    loadMessages()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chat])

  const loadMessages = async () => {
    try {
      const res = await messagingService.getMessages(chat._id)
      setMessages(res?.data?.data || res?.data || [])
      scrollToBottom()
    } catch (err) {
      console.error('Failed to load messages', err)
    }
  }

  const scrollToBottom = () => {
    setTimeout(() => {
      if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
    }, 50)
  }

  const send = async (e) => {
    e.preventDefault()
    if (!text.trim()) return
    try {
      const payload = { chatId: chat._id, content: text.trim() }
      const res = await messagingService.sendMessage(payload)
      const msg = res?.data?.data || res?.data || res
      setMessages((m) => [...m, msg])
      setText('')
      scrollToBottom()
    } catch (err) {
      console.error('Failed to send message', err)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between border-b p-2">
        <div>
          <div className="font-semibold">{chat.name || chat.directMessageWith?.firstName || 'Chat'}</div>
          <div className="text-xs text-gray-500">{chat.description || ''}</div>
        </div>
        <div>
          <button className="text-sm text-gray-600" onClick={onClose}>Close</button>
        </div>
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
        {messages.map((m) => (
          <div key={m._id || Math.random()} className={`max-w-lg ${m.isSystem ? 'text-sm text-gray-500' : ''}`}>
            <div className="text-sm"><strong>{m.senderName || m.sender?.firstName || 'You'}</strong></div>
            <div className="bg-white p-2 rounded mt-1 shadow-sm">{m.content}</div>
            <div className="text-xs text-gray-400 mt-1">{new Date(m.createdAt || m.created || Date.now()).toLocaleString()}</div>
          </div>
        ))}
      </div>

      <form className="p-3 border-t flex gap-2" onSubmit={send}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 border rounded px-3 py-2"
        />
        <button className="px-4 py-2 bg-indigo-600 text-white rounded" type="submit">Send</button>
      </form>
    </div>
  )
}
