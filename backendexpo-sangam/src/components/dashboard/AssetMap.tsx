import { useEffect, useRef, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Asset } from '@/types/domain';

interface AssetMapProps {
  assets: Asset[];
  onAssetClick?: (asset: Asset) => void;
  className?: string;
}

const STATUS_COLORS = {
  active: '#00ff88',   // Green - all good
  pending: '#f59e0b',  // Orange - warning
  alert: '#ef4444',    // Red - tampered/critical
};

export function AssetMap({ assets, onAssetClick, className }: AssetMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          'carto-dark': {
            type: 'raster',
            tiles: [
              'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
              'https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
              'https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
            ],
            tileSize: 256,
          },
        },
        layers: [
          {
            id: 'carto-dark-layer',
            type: 'raster',
            source: 'carto-dark',
          },
        ],
      },
      center: [78.9629, 20.5937], // Center of India
      zoom: 4.5,
      attributionControl: false,
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Update markers when assets change
  const updateMarkers = useCallback(() => {
    if (!map.current) return;

    // Clear existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Add new markers
    assets.forEach((asset) => {
      const { location } = asset;

      // Skip if no valid location
      if (!location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
        console.warn(`Asset ${asset.id} has no valid location`);
        return;
      }

      if (Number.isNaN(location.lat) || Number.isNaN(location.lng)) {
        return;
      }

      const color = STATUS_COLORS[asset.status] || STATUS_COLORS.active;

      // Create marker element
      const el = document.createElement('div');
      el.className = 'asset-marker';
      el.innerHTML = `
        <div style="
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: ${color};
          border: 3px solid rgba(255,255,255,0.3);
          box-shadow: 0 0 20px ${color}80, 0 0 40px ${color}40;
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        " onmouseover="this.style.transform='scale(1.2)'; this.style.boxShadow='0 0 30px ${color}, 0 0 60px ${color}80';" 
           onmouseout="this.style.transform='scale(1)'; this.style.boxShadow='0 0 20px ${color}80, 0 0 40px ${color}40';">
          <div style="
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: white;
            opacity: 0.9;
          "></div>
        </div>
      `;

      el.addEventListener('click', () => {
        onAssetClick?.(asset);
      });

      // Create popup content
      const popupContent = `
        <div style="
          background: #1a1a2e;
          color: #fff;
          padding: 12px;
          border-radius: 8px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 12px;
          min-width: 180px;
          border: 1px solid ${color}40;
        ">
          <div style="font-weight: bold; color: ${color}; margin-bottom: 8px;">
            ${asset.id}
          </div>
          <div style="margin-bottom: 4px;">
            <span style="color: #888;">Type:</span> ${asset.name}
          </div>
          <div style="margin-bottom: 4px;">
            <span style="color: #888;">Status:</span> 
            <span style="color: ${color}; text-transform: uppercase;">${asset.status}</span>
          </div>
          <div style="margin-bottom: 4px;">
            <span style="color: #888;">Last Event:</span> ${asset.lastEventType || 'N/A'}
          </div>
          <div>
            <span style="color: #888;">Location:</span> ${asset.currentLocation}
          </div>
          <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #333; font-size: 10px; color: #666;">
            Click for details
          </div>
        </div>
      `;

      const popup = new maplibregl.Popup({
        offset: 25,
        closeButton: false,
        closeOnClick: false,
        className: 'asset-popup',
      }).setHTML(popupContent);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([location.lng, location.lat])
        .setPopup(popup)
        .addTo(map.current!);

      // Show popup on hover
      el.addEventListener('mouseenter', () => marker.togglePopup());
      el.addEventListener('mouseleave', () => marker.togglePopup());

      markersRef.current.push(marker);
    });
  }, [assets, onAssetClick]);

  useEffect(() => {
    updateMarkers();
  }, [updateMarkers]);

  return (
    <div className={`h-full w-full ${className || ''}`}>
      <div ref={mapContainer} className="h-full w-full rounded-lg" />
      <style>{`
        .maplibregl-popup-content {
          background: transparent !important;
          padding: 0 !important;
          box-shadow: none !important;
        }
        .maplibregl-popup-tip {
          display: none !important;
        }
      `}</style>
    </div>
  );
}



