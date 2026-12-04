import { useEffect, useState } from 'react';
import {
  getUserInventory,
  toggleEquipCosmetic,
  getVirtualWorldLogs,
  generateVirtualWorldLog
} from '../api/worldApi';

const RARITY_COLORS = {
  Common: '#9ca3af',
  Rare: '#3b82f6',
  Epic: '#a855f7',
  Legendary: '#eab308'
};

export default function VirtualWorldPage({ user }) {
  const [inventory, setInventory] = useState([]);
  const [logs, setLogs] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadWorldData = async () => {
    try {
      const [invRes, logRes] = await Promise.all([
        getUserInventory(user.userId),
        getVirtualWorldLogs(user.userId)
      ]);
      setInventory(invRes.data);
      setLogs(logRes.data);
    } catch (err) {
      console.error('Failed to load virtual world:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorldData();
  }, [user.userId]);

  const handleToggleEquip = async (inventoryId) => {
    try {
      const res = await toggleEquipCosmetic(inventoryId, user.userId);
      setInventory(res.data);
      const logRes = await getVirtualWorldLogs(user.userId);
      setLogs(logRes.data);
    } catch (err) {
      console.error('Failed to equip item:', err);
    }
  };

  const handleCheckVillager = async () => {
    try {
      const res = await generateVirtualWorldLog(user.userId);
      setLogs((prev) => [res.data, ...prev]);
    } catch (err) {
      console.error('Failed to generate log:', err);
    }
  };

  const equippedHat = inventory.find((i) => i.equipped && i.itemCategory === 'Hat');
  const equippedOutfit = inventory.find((i) => i.equipped && i.itemCategory === 'Outfit');
  const equippedAccessory = inventory.find((i) => i.equipped && i.itemCategory === 'Accessory');

  const filteredInventory =
    categoryFilter === 'All'
      ? inventory
      : inventory.filter((i) => i.itemCategory === categoryFilter);

  const formatTimestamp = (iso) => {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  if (loading) {
    return <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Entering StudyVille...</p>;
  }

  return (
    <div style={styles.container}>
      {/* Top Row: Avatar Room + Passive Virtual World Log */}
      <div style={styles.topGrid}>
        {/* Avatar Room Card */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>@{user.username}'s Cottage</div>
          <div style={styles.avatarBody}>
            <div style={styles.avatarStage}>
              <div style={styles.hatSlot}>{equippedHat ? equippedHat.imageAssetPath : '·'}</div>
              <div style={styles.avatarBodyIcon}>🧑‍💻</div>
              <div style={styles.gearRow}>
                <span title="Outfit">{equippedOutfit ? equippedOutfit.imageAssetPath : '👕'}</span>
                <span title="Accessory">{equippedAccessory ? equippedAccessory.imageAssetPath : '✨'}</span>
              </div>
            </div>
            <div style={styles.loadoutSummary}>
              <div><strong>Hat:</strong> {equippedHat ? equippedHat.itemName : 'None'}</div>
              <div><strong>Outfit:</strong> {equippedOutfit ? equippedOutfit.itemName : 'Default'}</div>
              <div><strong>Accessory:</strong> {equippedAccessory ? equippedAccessory.itemName : 'None'}</div>
            </div>
          </div>
        </div>

        {/* Passive Virtual World Log */}
        <div style={styles.card}>
          <div style={styles.logHeader}>
            <span>Virtual World Activity Log</span>
            <button onClick={handleCheckVillager} style={styles.checkBtn}>
              + Check Villager
            </button>
          </div>
          <div style={styles.logBody}>
            <div style={styles.terminal}>
              {logs.map((log) => (
                <div key={log.logId} style={styles.logLine}>
                  <span style={styles.timestamp}>[{formatTimestamp(log.generatedAt)}]</span>{' '}
                  <span>{log.logText}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Wardrobe Inventory */}
      <div style={styles.card}>
        <div style={styles.wardrobeHeader}>
          <span>Avatar Wardrobe ({inventory.length} Unlocked)</span>
          <div style={styles.filterTabs}>
            {['All', 'Hat', 'Outfit', 'Accessory'].map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  style={{
                    ...styles.filterBtn,
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg-input)',
                    color: active ? 'var(--accent-text)' : 'var(--text-secondary)',
                    fontWeight: active ? '600' : '500'
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ padding: '1.25rem' }}>
          {filteredInventory.length === 0 ? (
            <div style={styles.empty}>
              No cosmetics unlocked here yet! Complete Focus Sessions to roll random loot drops.
            </div>
          ) : (
            <div style={styles.itemGrid}>
              {filteredInventory.map((item) => (
                <div
                  key={item.inventoryId}
                  style={{
                    ...styles.itemCard,
                    borderColor: item.equipped ? 'var(--success)' : RARITY_COLORS[item.rarity] || 'var(--border-strong)'
                  }}
                >
                  {item.equipped && <span style={styles.equippedBadge}>Equipped</span>}
                  <div style={styles.itemIcon}>{item.imageAssetPath}</div>
                  <div style={styles.itemName}>{item.itemName}</div>
                  <div style={{ fontSize: '0.78rem', color: RARITY_COLORS[item.rarity], fontWeight: '600', marginBottom: '0.75rem' }}>
                    {item.rarity} • {item.itemCategory}
                  </div>
                  <button
                    onClick={() => handleToggleEquip(item.inventoryId)}
                    style={{
                      ...styles.equipBtn,
                      backgroundColor: item.equipped ? 'var(--bg-card-header)' : 'var(--accent)',
                      color: item.equipped ? 'var(--text-primary)' : 'var(--accent-text)',
                      border: item.equipped ? '1px solid var(--border-strong)' : 'none'
                    }}
                  >
                    {item.equipped ? 'Unequip' : 'Equip'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: '940px', margin: '0 auto', padding: '1.25rem 2rem 2rem', display: 'flex', flexDirection: 'column', gap: '1rem' },
  topGrid: { display: 'grid', gridTemplateColumns: '290px 1fr', gap: '1rem' },
  card: {
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column'
  },
  cardHeader: {
    backgroundColor: 'var(--bg-card-header)',
    padding: '0.5rem 1rem',
    textAlign: 'center',
    fontSize: '0.94rem',
    fontWeight: '500',
    color: 'var(--text-primary)',
    borderBottom: '1px solid var(--border-color)'
  },
  avatarBody: {
    padding: '1.1rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  avatarStage: {
    width: '100%',
    padding: '1.4rem 1rem',
    borderRadius: '10px',
    backgroundColor: 'var(--bg-subtle)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '0.9rem',
    border: '1px solid var(--border-color)'
  },
  hatSlot: { fontSize: '2.2rem', height: '2.5rem', lineHeight: 1 },
  avatarBodyIcon: { fontSize: '3.5rem', lineHeight: 1.1 },
  gearRow: { display: 'flex', gap: '1rem', fontSize: '1.8rem', marginTop: '0.5rem' },
  loadoutSummary: { width: '100%', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 },
  logHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.45rem 1rem',
    backgroundColor: 'var(--bg-card-header)',
    borderBottom: '1px solid var(--border-color)',
    fontSize: '0.94rem',
    fontWeight: '500',
    color: 'var(--text-primary)'
  },
  checkBtn: {
    padding: '0.25rem 0.7rem',
    borderRadius: '999px',
    border: '1px solid var(--border-strong)',
    backgroundColor: 'var(--bg-input)',
    color: 'var(--text-primary)',
    fontSize: '0.78rem',
    fontWeight: '600',
    cursor: 'pointer'
  },
  logBody: { padding: '1rem', flex: 1, display: 'flex' },
  terminal: {
    flex: 1,
    maxHeight: '260px',
    overflowY: 'auto',
    backgroundColor: 'var(--bg-subtle)',
    borderRadius: '10px',
    padding: '0.9rem',
    fontSize: '0.88rem',
    border: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.6rem'
  },
  logLine: { color: 'var(--text-secondary)', lineHeight: 1.45 },
  timestamp: { color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums', fontWeight: '600' },
  wardrobeHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '0.5rem',
    padding: '0.5rem 1rem',
    backgroundColor: 'var(--bg-card-header)',
    borderBottom: '1px solid var(--border-color)',
    fontSize: '0.94rem',
    fontWeight: '500',
    color: 'var(--text-primary)'
  },
  filterTabs: { display: 'flex', gap: '0.4rem' },
  filterBtn: {
    padding: '0.25rem 0.7rem',
    borderRadius: '999px',
    border: '1px solid var(--border-strong)',
    cursor: 'pointer',
    fontSize: '0.8rem'
  },
  empty: { textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' },
  itemGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))', gap: '0.9rem' },
  itemCard: {
    position: 'relative',
    backgroundColor: 'var(--bg-subtle)',
    borderRadius: '12px',
    padding: '1rem',
    border: '2px solid var(--border-strong)',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  equippedBadge: {
    position: 'absolute',
    top: '8px',
    right: '8px',
    fontSize: '0.7rem',
    fontWeight: '700',
    backgroundColor: 'var(--success-bg)',
    color: 'var(--success)',
    padding: '0.15rem 0.45rem',
    borderRadius: '999px'
  },
  itemIcon: { fontSize: '2.5rem', margin: '0.5rem 0' },
  itemName: { fontWeight: '600', color: 'var(--text-primary)', fontSize: '0.92rem', marginBottom: '0.2rem' },
  equipBtn: {
    width: '100%',
    padding: '0.45rem',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer',
    fontSize: '0.84rem'
  }
};