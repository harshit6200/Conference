import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MeetingRoomService from '../../services/meetingRoomService';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const Join = () => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async (e) => {
    e?.preventDefault();
    setError('');
    if (!code) return setError('Please enter a meeting code or link');

    // Extract a possible room code from a link
    const match = code.match(/([A-Z0-9]{6,}-[A-Z0-9]{6,}-[A-Z0-9]{6,})/i);
    const roomId = match ? match[1] : code.trim();

    try {
      setLoading(true);
      const room = await MeetingRoomService.getMeetingRoomByRoomId(roomId);
      if (!room) {
        setError('Meeting not found. Check the code and try again.');
        return;
      }

      // Navigate to meeting-room route using the internal room id
      navigate(`/meeting-room/${room.id}`);
    } catch (err) {
      console.error('Join error:', err);
      setError('Failed to join meeting. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow">
        <h2 className="text-2xl font-semibold mb-4">Join a meeting</h2>
        <p className="text-sm text-gray-600 mb-4">Enter a meeting code or paste a meeting link to join.</p>
        <form onSubmit={handleJoin} className="space-y-4">
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter meeting code or link" />
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <Button type="submit" loading={loading} className="w-full">Join</Button>
        </form>
      </div>
    </div>
  );
};

export default Join;
