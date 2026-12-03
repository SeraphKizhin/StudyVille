import { useEffect, useState } from 'react';
import { getUserProfile } from '../api/profileApi';

export default function ProfilePage({ user }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getUserProfile(user.userId);
        setProfile(res.data);
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user.userId]);

  if (loading || !profile) {
    return <p style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>Loading Villager Profile...</p>;
  }

  const equippedHat = profile.equippedItems.find((i) => i.itemCategory === 'Hat');
  const equippedOutfit = profile.equippedItems.find((i) => i.itemCategory === 'Outfit');
  const equippedAccessory = profile.equippedItems.find((i) => i.itemCategory === 'Accessory');

  return (
    <div style={styles.container}>
      {/* Top Banner: Avatar + Summary Stats */}
      <div style={styles.headerCard}>
        <div style={styles.avatarBox}>
          <div style={{ fontSize: '1.8rem', height: '2rem' }}>{equippedHat ? equippedHat.imageAssetPath : '·'}</div>
          <div style={{ fontSize: '3rem', lineHeight: 1 }}>🧑‍💻</div>
          <div style={{ display: 'flex', gap: '0.75rem', fontSize: '1.4rem', marginTop: '0.25rem' }}>
            <span>{equippedOutfit ? equippedOutfit.imageAssetPath : '👕'}</span>
            <span>{equippedAccessory ? equippedAccessory.imageAssetPath : '✨'}</span>
          </div>
        </div>

        <div style={styles.headerInfo}>
          <h2 style={{ margin: '0 0 0.25rem', color: '#a78bfa' }}>@{profile.username}</h2>
          <p style={{ margin: '0 0 1rem', color: '#9ca3af', fontSize: '0.85rem' }}>
            Villager since {new Date(profile.joinedAt).toLocaleDateString()}
          </p>

          <div style={styles.statsRow}>
            <div style={styles.statPill}>
              <div style={styles.statValue}>{profile.totalFocusMinutes}m</div>
              <div style={styles.statLabel}>Focus Time</div>
            </div>
            <div style={styles.statPill}>
              <div style={styles.statValue}>{profile.totalSessionsCompleted}</div>
              <div style={styles.statLabel}>Sessions</div>
            </div>
            <div style={styles.statPill}>
              <div style={styles.statValue}>{profile.totalExpEarned}</div>
              <div style={styles.statLabel}>Total EXP</div>
            </div>
            <div style={styles.statPill}>
              <div style={styles.statValue}>{profile.totalCosmeticsUnlocked}</div>
              <div style={styles.statLabel}>Cosmetics</div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: RPG Skill Sheet + Achievements */}
      <div style={styles.twoCol}>
        {/* RPG Skill Sheet */}
        <div style={styles.sectionCard}>
          <h3 style={styles.sectionTitle}>RPG Skill Sheet</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {profile.skills.map((skill) => {
              const pct = Math.min(100, Math.round((skill.currentExp / skill.expToNextLevel) * 100));
              return (
                <div key={skill.skillId}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.3rem' }}>
                    <strong>{skill.skillName}</strong>
                    <span style={{ color: '#c4b5fd' }}>
                      Lv. {skill.currentLevel} • {skill.currentExp}/{skill.expToNextLevel} EXP
                    </span>
                  </div>
                  <div style={styles.barTrack}>
                    <div style={{ ...styles.barFill, width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Achievements */}
        <div style={styles.sectionCard}>
          <h3 style={styles.sectionTitle}>Achievements</h3>
          <div style={styles.achGrid}>
            {profile.achievements.map((ach, idx) => (
              <div
                key={idx}
                style={{
                  ...styles.achCard,
                  opacity: ach.unlocked ? 1 : 0.4,
                  borderColor: ach.unlocked ? '#34d399' : '#2a2a3c'
                }}
              >
                <div style={{ fontSize: '1.6rem' }}>{ach.icon}</div>
                <div style={{ fontWeight: 'bold', fontSize: '0.88rem', marginTop: '0.25rem' }}>{ach.title}</div>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.15rem' }}>{ach.description}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: My Uploaded Proof Gallery */}
      <div style={styles.sectionCard}>
        <h3 style={styles.sectionTitle}>My Proof Gallery ({profile.myPosts.length})</h3>
        {profile.myPosts.length === 0 ? (
          <p style={{ color: '#9ca3af', textAlign: 'center', padding: '1rem' }}>
            No post-session uploads yet. Share your work after a Focus Session to build your gallery!
          </p>
        ) : (
          <div style={styles.galleryGrid}>
            {profile.myPosts.map((post) => (
              <div key={post.postId} style={styles.galleryCard}>
                {post.imageUrl && (
                  <img
                    src={`http://localhost:8080${post.imageUrl}`}
                    alt="Proof"
                    style={styles.galleryImg}
                  />
                )}
                <div style={{ padding: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#c4b5fd', marginBottom: '0.4rem' }}>
                    <span>#{post.skillName} • {post.durationMinutes}m</span>
                    <span>♥ {post.likeCount}</span>
                  </div>
                  {post.contentText && (
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#e5e7eb' }}>{post.contentText}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: '1000px', margin: '0 auto', padding: '2rem 1rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  headerCard: {
    display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap',
    backgroundColor: '#1e1e2e', borderRadius: '16px', padding: '1.5rem'
  },
  avatarBox: {
    width: '130px', padding: '1rem', borderRadius: '14px', backgroundColor: '#12121a',
    border: '1px solid #2a2a3c', display: 'flex', flexDirection: 'column', alignItems: 'center'
  },
  headerInfo: { flex: 1, minWidth: '240px' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.75rem' },
  statPill: { backgroundColor: '#12121a', padding: '0.75rem', borderRadius: '10px', textAlign: 'center', border: '1px solid #2a2a3c' },
  statValue: { fontSize: '1.35rem', fontWeight: 'bold', color: '#34d399' },
  statLabel: { fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.15rem' },
  twoCol: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' },
  sectionCard: { backgroundColor: '#1e1e2e', borderRadius: '14px', padding: '1.5rem' },
  sectionTitle: { margin: '0 0 1rem', color: '#a78bfa', fontSize: '1.05rem' },
  barTrack: { width: '100%', height: '8px', backgroundColor: '#12121a', borderRadius: '999px', overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: '#7c3aed', transition: 'width 0.3s ease' },
  achGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem' },
  achCard: {
    backgroundColor: '#12121a', borderRadius: '10px', padding: '0.85rem',
    border: '1px solid #2a2a3c', textAlign: 'center'
  },
  galleryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' },
  galleryCard: { backgroundColor: '#12121a', borderRadius: '12px', overflow: 'hidden', border: '1px solid #2a2a3c' },
  galleryImg: { width: '100%', height: '150px', objectFit: 'cover', display: 'block' }
};