import React from 'react';

interface FeatureLockOverlayProps {
    isLocked: boolean;
    onUnlock: () => void;
    children: React.ReactNode;
    blurStrength?: 'sm' | 'md' | 'lg' | 'none';
}

const FeatureLockOverlay: React.FC<FeatureLockOverlayProps> = ({ isLocked, onUnlock, children, blurStrength = 'sm' }) => {
    if (!isLocked) {
        return <>{children}</>;
    }

    const blurClass = {
        'none': '',
        'sm': 'blur-sm',
        'md': 'blur-md',
        'lg': 'blur-lg'
    }[blurStrength];

    return (
        <div className="relative w-full h-full overflow-hidden group cursor-pointer" onClick={onUnlock}>
            {/* Content blurred */}
            <div className={`w-full h-full transition-all duration-500 pointer-events-none select-none ${blurClass} opacity-60`}>
                {children}
            </div>

            {/* Lock Overlay */}
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-emerald-950/20 backdrop-blur-[2px] transition-colors hover:bg-emerald-950/30">
                <div className="w-16 h-16 rounded-full bg-white shadow-2xl flex items-center justify-center mb-4 transform group-hover:scale-110 transition-transform duration-300 border-4 border-emerald-50">
                    <i className="fa-solid fa-lock text-emerald-600 text-2xl"></i>
                </div>
                <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl shadow-lg">
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-900 flex items-center gap-2">
                        <i className="fa-solid fa-star text-amber-400"></i>
                        Conteúdo Premium
                    </span>
                </div>
            </div>
        </div>
    );
};

export default FeatureLockOverlay;
