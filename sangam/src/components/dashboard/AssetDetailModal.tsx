import { X, Shield, AlertTriangle, CheckCircle, Clock, MapPin, User, Cpu, Link, ExternalLink } from 'lucide-react';
import { Asset, AssetEvent } from '@/types/domain';

interface AssetDetailModalProps {
  asset: Asset;
  events: AssetEvent[];
  conflicts: number;
  onClose: () => void;
}

const EVENT_COLORS: Record<string, string> = {
  REGISTERED: '#00ff88',
  DISPATCHED: '#3b82f6',
  DISPATCH: '#3b82f6',
  ARRIVED: '#8b5cf6',
  INSPECTED: '#06b6d4',
  CHECKPOINT: '#06b6d4',
  TRANSIT: '#f59e0b',
  TAMPERED: '#ef4444',
  TAMPER: '#ef4444',
  DELAYED: '#f59e0b',
};

const EVENT_ICONS: Record<string, string> = {
  REGISTERED: '📦',
  DISPATCHED: '🚚',
  DISPATCH: '🚚',
  ARRIVED: '📍',
  INSPECTED: '🔍',
  CHECKPOINT: '🛂',
  TRANSIT: '🔄',
  TAMPERED: '🚨',
  TAMPER: '🚨',
  DELAYED: '⏰',
};

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function truncateHash(hash: string): string {
  if (!hash || hash.length < 12) return hash;
  return `${hash.slice(0, 8)}...${hash.slice(-4)}`;
}

export function AssetDetailModal({ asset, events, conflicts, onClose }: AssetDetailModalProps) {
  const sortedEvents = [...events].sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));
  const hasTampering = conflicts > 0 || asset.status === 'alert';

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#0f0f14] border border-[#2a2a3a] rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#2a2a3a]">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{
                background: hasTampering ? '#ef444420' : '#00ff8820',
                border: `2px solid ${hasTampering ? '#ef4444' : '#00ff88'}`,
              }}
            >
              {hasTampering ? (
                <AlertTriangle className="w-5 h-5 text-red-500" />
              ) : (
                <Shield className="w-5 h-5 text-green-400" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-white">{asset.id}</span>
                {hasTampering && (
                  <span className="px-2 py-0.5 text-xs bg-red-500/20 text-red-400 rounded border border-red-500/30">
                    ALERT
                  </span>
                )}
              </div>
              <span className="text-sm text-gray-400">{asset.name}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#1a1a2a] rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Tampering Alert */}
        {hasTampering && (
          <div className="mx-4 mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <div>
              <div className="font-semibold text-red-400">TAMPERING DETECTED!</div>
              <div className="text-sm text-red-300/70">
                {conflicts} conflict(s) found in event chain
              </div>
            </div>
          </div>
        )}

        {/* Asset Info */}
        <div className="p-4 border-b border-[#2a2a3a]">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Asset Information
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-xs text-gray-500">BATCH</div>
              <div className="font-mono text-sm text-white">{asset.batch || 'N/A'}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500">ORIGIN</div>
              <div className="font-mono text-sm text-white">{asset.origin || 'Unknown'}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500">CREATED</div>
              <div className="font-mono text-sm text-white">
                {asset.lastSeen ? formatDate(asset.lastSeen) : 'N/A'}
              </div>
            </div>
          </div>
        </div>

        {/* Event Timeline */}
        <div className="flex-1 overflow-y-auto p-4">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
            Event Chain Timeline
          </h3>

          {sortedEvents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No events recorded for this asset
            </div>
          ) : (
            <div className="space-y-4">
              {sortedEvents.map((event, index) => {
                const color = EVENT_COLORS[event.event_type] || '#888';
                const icon = EVENT_ICONS[event.event_type] || '📋';
                const isGenesis = index === 0;
                const isTampered = event.event_type === 'TAMPERED' || event.event_type === 'TAMPER';

                return (
                  <div key={event.id} className="relative pl-8">
                    {/* Timeline line */}
                    {index < sortedEvents.length - 1 && (
                      <div
                        className="absolute left-[14px] top-8 w-0.5 h-full"
                        style={{ background: '#2a2a3a' }}
                      />
                    )}

                    {/* Event dot */}
                    <div
                      className="absolute left-0 top-1 w-7 h-7 rounded-full flex items-center justify-center text-sm"
                      style={{
                        background: `${color}20`,
                        border: `2px solid ${color}`,
                      }}
                    >
                      {icon}
                    </div>

                    {/* Event content */}
                    <div
                      className={`p-3 rounded-lg border ${
                        isTampered
                          ? 'bg-red-500/5 border-red-500/30'
                          : 'bg-[#1a1a2a] border-[#2a2a3a]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="font-semibold"
                            style={{ color }}
                          >
                            {event.event_type}
                          </span>
                          {event.location && (
                            <>
                              <span className="text-gray-500">•</span>
                              <span className="text-gray-400 text-sm">{event.location}</span>
                            </>
                          )}
                        </div>
                        <div className="text-right text-xs text-gray-500">
                          <div>{formatDate(event.timestamp)}</div>
                          <div>{formatTime(event.timestamp)}</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {event.operator && (
                          <div className="flex items-center gap-1 text-gray-400">
                            <User className="w-3 h-3" />
                            <span>Operator:</span>
                            <span className="font-mono text-white">{event.operator}</span>
                          </div>
                        )}
                        {event.device_id && (
                          <div className="flex items-center gap-1 text-gray-400">
                            <Cpu className="w-3 h-3" />
                            <span>Device:</span>
                            <span className="font-mono text-white">{event.device_id}</span>
                          </div>
                        )}
                      </div>

                      <div className="mt-2 pt-2 border-t border-[#2a2a3a] flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1 text-gray-500">
                          <Link className="w-3 h-3" />
                          <span>Signature:</span>
                          <span className="font-mono text-gray-400">{truncateHash(event.hash)}</span>
                        </div>
                        {isGenesis && (
                          <span className="text-green-400 flex items-center gap-1">
                            <span>🔗</span> Genesis Event
                          </span>
                        )}
                        {!isGenesis && event.previous_hash && (
                          <span className="text-gray-500 flex items-center gap-1">
                            <span>🔗</span> Chained to Event #{index}
                          </span>
                        )}
                      </div>

                      {event.synced === 1 && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-green-400">
                          <CheckCircle className="w-3 h-3" />
                          <span>Synced to Blockchain</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}



