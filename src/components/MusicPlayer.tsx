import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Disc3, Terminal } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "ERR_0x01",
    artist: "SYS.ADMIN",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    id: 2,
    title: "MEM_LEAK",
    artist: "NULL_PTR",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: 3,
    title: "BUFFER_OVERFLOW",
    artist: "DAEMON",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  }
];

export default function MusicPlayer({ onTrackChange }: { onTrackChange: (color: string) => void }) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const toggleMute = () => setIsMuted(!isMuted);

  return (
    <div className="bg-black p-6 jarring-border-magenta relative z-10">
      <div className="absolute top-0 left-0 bg-fuchsia-500 text-black font-digital text-[10px] px-2 py-1 flex items-center gap-2">
        <Terminal className="w-3 h-3" /> AUDIO_SUBROUTINE
      </div>
      
      <div className="flex items-center gap-4 mb-6 mt-4">
        <div className={`w-16 h-16 bg-black border-2 border-cyan-400 flex items-center justify-center ${isPlaying ? 'animate-[spin_2s_steps(4)_infinite]' : ''}`}>
          <Disc3 className="w-8 h-8 text-fuchsia-500" />
        </div>
        <div>
          <h3 className="text-xl font-digital text-cyan-400 uppercase truncate w-40">{currentTrack.title}</h3>
          <p className="text-fuchsia-500 font-vt323 text-xl">{'>'} {currentTrack.artist}</p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 mb-6">
        <button onClick={prevTrack} className="text-cyan-400 hover:text-fuchsia-500 transition-none bg-black border border-cyan-400 p-2 cursor-pointer">
          <SkipBack className="w-6 h-6" />
        </button>
        <button 
          onClick={togglePlay} 
          className="w-14 h-14 flex items-center justify-center bg-fuchsia-500 text-black hover:bg-cyan-400 transition-none border-2 border-black cursor-pointer"
        >
          {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
        </button>
        <button onClick={nextTrack} className="text-cyan-400 hover:text-fuchsia-500 transition-none bg-black border border-cyan-400 p-2 cursor-pointer">
          <SkipForward className="w-6 h-6" />
        </button>
      </div>

      <div className="flex items-center gap-3 border-t border-dashed border-cyan-400 pt-4">
        <button onClick={toggleMute} className="text-fuchsia-500 hover:text-cyan-400 cursor-pointer">
          {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(parseFloat(e.target.value));
            if (isMuted) setIsMuted(false);
          }}
          className="w-full h-2 bg-black border border-cyan-400 appearance-none cursor-pointer accent-fuchsia-500"
        />
      </div>

      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onEnded={nextTrack}
        crossOrigin="anonymous"
      />
    </div>
  );
}
