import React, { useEffect, useRef } from 'react';

const RemoteVideo = ({ peerId, stream, participant, isActive }) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (stream) {
      try { el.srcObject = stream; } catch (e) { console.warn('Could not set srcObject', e); }
    }
  }, [stream]);

  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden relative">
      {stream ? (
        <video
          ref={ref}
          autoPlay
          playsInline
          className="w-full h-48 object-cover bg-black"
        />
      ) : (
        <div className="w-full h-48 bg-gray-700 flex items-center justify-center">
          <div className="text-white text-center">
            <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-xl font-bold">
                {participant?.full_name?.charAt(0) || participant?.email?.charAt(0) || 'U'}
              </span>
            </div>
            <p className="text-sm">{participant?.full_name || participant?.email}</p>
            {!participant?.is_video_enabled && (
              <p className="text-xs text-gray-400">Video Off</p>
            )}
            {!participant?.is_audio_enabled && (
              <p className="text-xs text-gray-400">Muted</p>
            )}
          </div>
        </div>
      )}

      <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
        {participant?.full_name || participant?.email}
      </div>

      {isActive && (
        <div className="absolute top-2 right-2 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
      )}
    </div>
  );
};

export default RemoteVideo;
