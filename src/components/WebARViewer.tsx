'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Smartphone, Monitor, AlertCircle, ExternalLink } from 'lucide-react';

interface WebARViewerProps {
  modelUrl?: string;
  productName: string;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & {
        src?: string;
        alt?: string;
        ar?: boolean | string;
        'ar-modes'?: string;
        'camera-controls'?: boolean | string;
        'auto-rotate'?: boolean | string;
        poster?: string;
        style?: React.CSSProperties;
        'shadow-intensity'?: string;
        exposure?: string;
        'environment-image'?: string;
        'ios-src'?: string;
        loading?: string;
      }, HTMLElement>;
    }
  }
}

export default function WebARViewer({ modelUrl, productName }: WebARViewerProps) {
  const [arSupported, setArSupported] = useState<boolean | null>(null);
  const [arMode, setArMode] = useState<'webxr' | 'model-viewer' | 'none'>('none');
  const [modelViewerLoaded, setModelViewerLoaded] = useState(false);

  const fallbackModelUrl = 'https://modelviewer.dev/shared-assets/models/Astronaut.glb';
  const url = modelUrl || fallbackModelUrl;

  useEffect(() => {
    const checkARSupport = async () => {
      try {
        // Check for WebXR AR support (Android Chrome)
        if ('xr' in navigator) {
          const xrNav = navigator as any;
          const webxrSupported = await xrNav.xr.isSessionSupported('immersive-ar').catch(() => false);
          if (webxrSupported) {
            setArSupported(true);
            setArMode('webxr');
            return;
          }
        }
        
        // Fallback: detect iOS for AR Quick Look
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        if (isIOS) {
          setArSupported(true);
          setArMode('model-viewer');
        } else {
          // Desktop or unsupported device – offer model-viewer 3D only
          setArSupported(false);
          setArMode('model-viewer');
        }
      } catch (err) {
        setArSupported(false);
        setArMode('model-viewer');
      }
    };

    checkARSupport();

    // Load model-viewer web component script
    const existingScript = document.querySelector('script[src*="model-viewer"]');
    if (!existingScript) {
      const script = document.createElement('script');
      script.type = 'module';
      script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js';
      script.onload = () => setModelViewerLoaded(true);
      document.head.appendChild(script);
    } else {
      setModelViewerLoaded(true);
    }
  }, []);

  const isIOS = typeof window !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);

  return (
    <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-white">Augmented Reality</h3>
          <p className="text-xs text-gray-400 mt-0.5">See this product in your own space.</p>
        </div>
        
        {arSupported !== null && (
          <span className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ${
            arSupported
              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
              : 'bg-amber-500/10 border border-amber-500/20 text-amber-400'
          }`}>
            {arSupported ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                AR Supported
              </>
            ) : (
              <>
                <AlertCircle className="w-3 h-3" />
                AR not available
              </>
            )}
          </span>
        )}
      </div>

      {/* Device requirements note */}
      <div className="grid grid-cols-2 gap-3">
        <div className={`flex items-center gap-2.5 p-3 rounded-xl border ${
          arMode === 'webxr' ? 'border-violet-500/40 bg-violet-500/10' : 'border-white/5 bg-white/3'
        }`}>
          <Smartphone className={`w-5 h-5 ${arMode === 'webxr' ? 'text-violet-400' : 'text-gray-500'}`} />
          <div>
            <p className={`text-xs font-semibold ${arMode === 'webxr' ? 'text-violet-300' : 'text-gray-400'}`}>Android AR</p>
            <p className="text-[10px] text-gray-500">Chrome WebXR</p>
          </div>
        </div>
        <div className={`flex items-center gap-2.5 p-3 rounded-xl border ${
          isIOS ? 'border-cyan-500/40 bg-cyan-500/10' : 'border-white/5 bg-white/3'
        }`}>
          <Monitor className={`w-5 h-5 ${isIOS ? 'text-cyan-400' : 'text-gray-500'}`} />
          <div>
            <p className={`text-xs font-semibold ${isIOS ? 'text-cyan-300' : 'text-gray-400'}`}>iOS AR</p>
            <p className="text-[10px] text-gray-500">AR Quick Look</p>
          </div>
        </div>
      </div>

      {/* model-viewer embed for both AR and 3D preview fallback */}
      {modelViewerLoaded && (
        <div className="w-full rounded-xl overflow-hidden border border-white/10 bg-black/30" style={{ height: '280px' }}>
          <model-viewer
            src={url}
            alt={`3D model of ${productName}`}
            ar={true}
            ar-modes="webxr scene-viewer quick-look"
            camera-controls={true}
            auto-rotate={true}
            shadow-intensity="1"
            exposure="1"
            environment-image="neutral"
            loading="lazy"
            style={{ width: '100%', height: '100%', background: 'transparent' }}
          />
        </div>
      )}

      {!modelViewerLoaded && (
        <div className="w-full rounded-xl bg-black/30 border border-white/10 flex items-center justify-center" style={{ height: '280px' }}>
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="w-10 h-10 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
            <p className="text-xs text-gray-400">Loading AR viewer...</p>
          </div>
        </div>
      )}

      {!arSupported && (
        <div className="text-xs text-amber-400/80 bg-amber-500/5 border border-amber-500/10 rounded-xl p-3 leading-relaxed">
          <strong>AR requires a supported device:</strong> Use Chrome on Android or Safari on iOS for in-room AR placement. Desktop users can still view the 3D model above.
        </div>
      )}
    </div>
  );
}
