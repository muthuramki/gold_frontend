import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";

export default function SessionExpiryModal({
  isOpen,
  onStay,
  onLogout,
  countdownSec = 120, 
}) {
  const [secondsLeft, setSecondsLeft] = useState(countdownSec);

  useEffect(() => {
    if (!isOpen) {
      setSecondsLeft(countdownSec);
      return;
    }

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, countdownSec]);

  // Format seconds into MM:SS
  const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-125 mx-4 transition-all animate-in fade-in zoom-in duration-300">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
          <h2 className="text-gray-700 text-sm font-medium ">
           Are you still there?
          </h2>
          <button 
            onClick={onStay}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <IoClose size={20} />
          </button>
        </div>

        <div className="p-8 flex flex-col items-center">

          {/* Detailed Message */}
          <div className="text-gray-600 text-[14px] leading-relaxed  mb-8">
            <p className="mb-4">
             Your session is about to expire due to inactivity. For your security, we will log you out automatically in {secondsLeft} seconds.
            </p>
    
            <p className="">Please choose an option to continue.</p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 w-full">
            <button
              onClick={onStay}
              className="flex-1 h-12 bg-cyan-600 hover:bg-cyan-700 text-white text-[15px] font-bold rounded-lg transition-colors shadow-sm"
            >
              Stay signed in
            </button>
            <button
              onClick={onLogout}
              className="flex-1 h-12 bg-white border-2 border-cyan-600 text-cyan-600 text-[15px] font-bold rounded-lg hover:bg-gray-50 transition-all shadow-sm"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}