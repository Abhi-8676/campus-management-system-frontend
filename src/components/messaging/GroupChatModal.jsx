import React, { useState, useEffect } from 'react'
import { messagingService, userService } from '../../services/services'
import { useAuthStore } from '../../context/store'

export default function GroupChatModal({ onClose, onCreated }) {
  const { user: currentUser } = useAuthStore();
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [users, setUsers] = useState([])
  const [selectedUserIds, setSelectedUserIds] = useState([])

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await userService.getAllUsers();
      setUsers(res.data.users.filter(u => u._id !== currentUser?._id));
    } catch (err) {
      console.error('Failed to load users', err);
    }
  };

  const create = async (e) => {
    e.preventDefault()
    try {
      const payload = { name, description, participantIds: selectedUserIds }
      const res = await messagingService.createGroupChat(payload)
      const chat = res?.data?.data || res?.data || res
      if (onCreated) onCreated(chat)
    } catch (err) {
      console.error('Failed to create group chat', err)
    }
  }

  const toggleUser = (userId) => {
    if (selectedUserIds.includes(userId)) {
      setSelectedUserIds(selectedUserIds.filter(id => id !== userId));
    } else {
      setSelectedUserIds([...selectedUserIds, userId]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded shadow-lg w-full max-w-md p-4">
        <h3 className="text-lg font-semibold mb-2">Create Group Chat</h3>
        <form onSubmit={create} className="space-y-3">
          <div>
            <label className="block text-sm font-medium">Name</label>
            <input value={name} onChange={(e)=>setName(e.target.value)} className="w-full border rounded px-2 py-1" required />
          </div>
          <div>
            <label className="block text-sm font-medium">Description</label>
            <input value={description} onChange={(e)=>setDescription(e.target.value)} className="w-full border rounded px-2 py-1" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Select Members</label>
            <div className="max-h-40 overflow-y-auto border rounded p-2 space-y-1">
              {users.map(u => (
                <div key={u._id} className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    checked={selectedUserIds.includes(u._id)}
                    onChange={() => toggleUser(u._id)}
                  />
                  <span className="text-sm">{u.firstName} {u.lastName}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-3 py-1 border rounded">Cancel</button>
            <button type="submit" className="px-3 py-1 bg-indigo-600 text-white rounded">Create</button>
          </div>
        </form>
      </div>
    </div>
  )
}
