import { useEffect, useState } from 'react';
import {
  getUserInventory,
  toggleEquipCosmetic,
  getVirtualWorldLogs,
  generateVirtualWorldLog
} from '../api/worldApi';

const RARITY_COLORS = {
  Common: '#9ca3af',
  Rare: '#60a5fa',
  Epic: '#c084fc',
  Legendary: '#fbbf24'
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
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return <p style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>Entering StudyVille...</p>;
  }

  return (
    <div style={styles.container}>
      {/* Top Row: Avatar Room + Passive Virtual World Log */}
      <div style={styles.topGrid}>
        {/* Avatar Room Card */}
        <div style={styles.avatarCard}>
          <h3 style={styles.cardTitle}>@{user.username}'s Cottage</h3>
          <div style={styles.avatarStage}>
            <div style={styles.hatSlot}>{equippedHat ? equippedHat.imageAssetPath : '·'}</div>
            <div style={styles.avatarBody}>🧑‍💻</div>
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

        {/* Passive Virtual World Log Terminal */}
        <div style={styles.logCard}>
          <div style={styles.logHeader}>
            <h3 style={styles.cardTitle}>Virtual World Activity Log</h3>
            <button onClick={handleCheckVillager} style={styles.checkBtn}>
              Check on Villager
            </button>
          </div>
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

      {/* Bottom Section: Wardrobe Inventory */}
      <div style={styles.wardrobeSection}>
        <div style={styles.wardrobeHeader}>
          <h3 style={{ margin: 0, color: '#a78bfa' }}>Avatar Wardrobe ({inventory.length} Unlocked)</h3>
          <div style={styles.filterTabs}>
            {['All', 'Hat', 'Outfit', 'Accessory'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                style={{
                  ...styles.filterBtn,
                  backgroundColor: categoryFilter === cat ? '#7c3aed' : '#2a2a3c'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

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
                  borderColor: item.equipped ? '#34d399' : RARITY_COLORS[item.rarity] || '#374151'
                }}
              >
                {item.equipped && <span style={styles.equippedBadge}>Equipped</span>}
                <div style={styles.itemIcon}>{item.imageAssetPath}</div>
                <div style={styles.itemName}>{item.itemName}</div>
                <div style={{ fontSize: '0.78rem', color: RARITY_COLORS[item.rarity], marginBottom: '0.75rem' }}>
                  {item.rarity} • {item.itemCategory}
                </div>
                <button
                  onClick={() => handleToggleEquip(item.inventoryId)}
                  style={{
                    ...styles.equipBtn,
                    backgroundColor: item.equipped ? '#374151' : '#7c3aed'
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
  );
}

const styles = {
  container: { maxWidth: '1000px', margin: '0 auto', padding: '2rem 1rem' },
  topGrid: { display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.25rem', marginBottom: '1.5rem' },
  avatarCard: {
    backgroundColor: '#1e1e2e', borderRadius: '14px', padding: '1.25rem',
    display: 'flex', flexDirection: 'column', alignItems: 'center'
  },
  cardTitle: { margin: '0 0 1rem', color: '#a78bfa', fontSize: '1.05rem' },
  avatarStage: {
    width: '100%', padding: '1.5rem 1rem', borderRadius: '12px', backgroundColor: '#12121a',
    display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '1rem',
    border: '1px solid #2a2a3c'
  },
  hatSlot: { fontSize: '2.2rem', height: '2.5rem', lineHeight: 1 },
  avatarBody: { fontSize: '3.5rem', lineHeight: 1.1 },
  gearRow: { display: 'flex', gap: '1rem', fontSize: '1.8rem', marginTop: '0.5rem' },
  loadoutSummary: { width: '100%', fontSize: '0.85rem', color: '#d1d5db', lineHeight: 1.6 },
  logCard: {
    backgroundColor: '#1e1e2e', borderRadius: '14px', padding: '1.25rem',
    display: 'flex', flexDirection: 'column'
  },
  logHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' },
  checkBtn: {
    padding: '0.45rem 0.9rem', borderRadius: '8px', border: 'none',
    backgroundColor: '#7c3aed', color: '#fff', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer'
  },
  terminal: {
    flex: 1, maxHeight: '260px', overflowY: 'auto', backgroundColor: '#0f0f17',
    borderRadius: '10px', padding: '1rem', fontFamily: 'monospace', fontSize: '0.88rem',
    border: '1px solid #2a2a3c', display: 'flex', flexDirection: 'column', gap: '0.6rem'
  },
  logLine: { color: '#e5e7eb', lineHeight: 1.4 },
  timestamp: { color: '#34d399', fontWeight: 'bold' },
  wardrobeSection: { backgroundColor: '#1e1e2e', borderRadius: '14px', padding: '1.5rem' },
  wardrobeHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' },
  filterTabs: { display: 'flex', gap: '0.5rem' },
  filterBtn: {
    padding: '0.4rem 0.85rem', borderRadius: '8px', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '0.85rem'
  },
  empty: { textAlign: 'center', padding: '2rem', color: '#9ca3af' },
  itemGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '1rem' },
  itemCard: {
    position: 'relative', backgroundColor: '#12121a', borderRadius: '12px', padding: '1rem',
    border: '2px solid #374151', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center'
  },
  equippedBadge: {
    position: 'absolute', top: '8px', right: '8px', fontSize: '0.7rem', fontWeight: 'bold',
    backgroundColor: '#065f46', color: '#34d399', padding: '0.15rem 0.45rem', borderRadius: '999px'
  },
  itemIcon: { fontSize: '2.5rem', margin: '0.5rem 0' },
  itemName: { fontWeight: 'bold', color: '#f3f4f6', fontSize: '0.95rem', marginBottom: '0.2rem' },
  equipBtn: {
    width: '100%', padding: '0.45rem', borderRadius: '8px', border: 'none',
    color: '#fff', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.85rem'
  }
};