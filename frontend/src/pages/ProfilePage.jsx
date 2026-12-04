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
    return <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Loading Villager Profile...</p>;
  }

  const equippedHat = profile.equippedItems.find((i) => i.itemCategory === 'Hat');
  const equippedOutfit = profile.equippedItems.find((i) => i.itemCategory === 'Outfit');
  const equippedAccessory = profile.equippedItems.find((i) => i.itemCategory === 'Accessory');

  return (
    <div style={styles.container}>
      {/* Top Banner: Avatar + Summary Stats */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>Villager Profile</div>
        <div style={styles.headerBody}>
          <div style={styles.avatarBox}>
            <div style={{ fontSize: '1.8rem', height: '2rem' }}>{equippedHat ? equippedHat.imageAssetPath : '·'}</div>
            <div style={{ fontSize: '3rem', lineHeight: 1 }}>🧑‍💻</div>
            <div style={{ display: 'flex', gap: '0.75rem', fontSize: '1.4rem', marginTop: '0.25rem' }}>
              <span>{equippedOutfit ? equippedOutfit.imageAssetPath : '👕'}</span>
              <span>{equippedAccessory ? equippedAccessory.imageAssetPath : '✨'}</span>
            </div>
          </div>

          <div style={styles.headerInfo}>
            <h2 style={{ margin: '0 0 0.25rem', color: 'var(--text-primary)' }}>@{profile.username}</h2>
            <p style={{ margin: '0 0 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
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
      </div>

      {/* Middle Row: RPG Skill Sheet + Achievements */}
      <div style={styles.twoCol}>
        {/* RPG Skill Sheet */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>RPG Skill Sheet</div>
          <div style={styles.cardBody}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {profile.skills.map((skill) => {
                const pct = Math.min(100, Math.round((skill.currentExp / skill.expToNextLevel) * 100));
                return (
                  <div key={skill.skillId}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.3rem' }}>
                      <strong style={{ color: 'var(--text-primary)' }}>{skill.skillName}</strong>
                      <span style={{ color: 'var(--text-muted)' }}>
                        Lv. {skill.currentLevel} • {skill.currentExp}/{skill.expToNextLevel} EXP
                      </span>
                    </div>
                    <div style={styles.barTrack}>
                      <div style={{ ...styles.barFill, width: `${Math.max(pct, 4)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Achievements */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>Achievements</div>
          <div style={styles.cardBody}>
            <div style={styles.achGrid}>
              {profile.achievements.map((ach, idx) => (
                <div
                  key={idx}
                  style={{
                    ...styles.achCard,
                    opacity: ach.unlocked ? 1 : 0.45,
                    borderColor: ach.unlocked ? 'var(--success)' : 'var(--border-color)'
                  }}
                >
                  <div style={{ fontSize: '1.6rem' }}>{ach.icon}</div>
                  <div style={{ fontWeight: '600', fontSize: '0.86rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>{ach.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>{ach.description}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: My Uploaded Proof Gallery */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>My Proof Gallery ({profile.myPosts.length})</div>
        <div style={styles.cardBody}>
          {profile.myPosts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem', margin: 0 }}>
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', marginBottom: '0.4rem' }}>
                      <span style={styles.skillBadge}>#{post.skillName} • {post.durationMinutes}m</span>
                      <span style={{ color: 'var(--text-muted)' }}>♥ {post.likeCount}</span>
                    </div>
                    {post.contentText && (
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{post.contentText}</p>
                    )}
                  </div>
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
  card: {
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    overflow: 'hidden'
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
  cardBody: { padding: '1.15rem 1.25rem' },
  headerBody: {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'center',
    flexWrap: 'wrap',
    padding: '1.25rem'
  },
  avatarBox: {
    width: '130px',
    padding: '1rem',
    borderRadius: '12px',
    backgroundColor: 'var(--bg-subtle)',
    border: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  headerInfo: { flex: 1, minWidth: '240px' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.75rem' },
  statPill: {
    backgroundColor: 'var(--bg-subtle)',
    padding: '0.75rem',
    borderRadius: '10px',
    textAlign: 'center',
    border: '1px solid var(--border-color)'
  },
  statValue: { fontSize: '1.35rem', fontWeight: '600', color: 'var(--text-primary)' },
  statLabel: { fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' },
  twoCol: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' },
  barTrack: {
    width: '100%',
    height: '10px',
    backgroundColor: 'var(--bg-subtle)',
    border: '1px solid var(--border-strong)',
    borderRadius: '999px',
    overflow: 'hidden'
  },
  barFill: { height: '100%', backgroundColor: '#fcd34d', borderRadius: '999px', transition: 'width 0.3s ease' },
  achGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(135px, 1fr))', gap: '0.7rem' },
  achCard: {
    backgroundColor: 'var(--bg-subtle)',
    borderRadius: '10px',
    padding: '0.8rem',
    border: '1px solid var(--border-color)',
    textAlign: 'center'
  },
  galleryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' },
  galleryCard: {
    backgroundColor: 'var(--bg-subtle)',
    borderRadius: '10px',
    overflow: 'hidden',
    border: '1px solid var(--border-color)'
  },
  galleryImg: { width: '100%', height: '150px', objectFit: 'cover', display: 'block' },
  skillBadge: {
    padding: '0.15rem 0.5rem',
    borderRadius: '999px',
    backgroundColor: 'var(--badge-bg)',
    color: 'var(--badge-text)',
    fontWeight: '600'
  }
};