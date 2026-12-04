import { useEffect, useState } from 'react';
import { getCommunityFeed, togglePostLike, addPostComment } from '../api/communityApi';

export default function CommunityBoardPage({ user }) {
  const [posts, setPosts] = useState([]);
  const [commentInputs, setCommentInputs] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchFeed = async () => {
    try {
      const res = await getCommunityFeed(user.userId);
      setPosts(res.data);
    } catch (err) {
      console.error('Failed to load community feed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, [user.userId]);

  const handleToggleLike = async (postId) => {
    try {
      const res = await togglePostLike(postId, user.userId);
      setPosts((prev) =>
        prev.map((p) =>
          p.postId === postId
            ? { ...p, likedByCurrentUser: res.data.liked, likeCount: res.data.likeCount }
            : p
        )
      );
    } catch (err) {
      console.error('Failed to toggle like:', err);
    }
  };

  const handleAddComment = async (e, postId) => {
    e.preventDefault();
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;

    try {
      const res = await addPostComment(postId, user.userId, text);
      setPosts((prev) =>
        prev.map((p) =>
          p.postId === postId ? { ...p, comments: [...p.comments, res.data] } : p
        )
      );
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) {
      console.error('Failed to post comment:', err);
    }
  };

  if (loading) {
    return <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Loading Community Board...</p>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.headerBlock}>
        <h2 style={styles.heading}>Discover</h2>
        <p style={styles.subheading}>See what fellow villagers have been working on.</p>
      </div>

      {posts.length === 0 ? (
        <div style={styles.empty}>
          No posts yet! Complete a Focus Session and upload your proof to be the first.
        </div>
      ) : (
        <div style={styles.masonry}>
          {posts.map((post) => (
            <div key={post.postId} style={styles.card}>
              <div style={styles.cardTopBar}>
                <span style={styles.username}>@{post.username}</span>
                <span style={styles.skillBadge}>
                  #{post.skillName} • {post.durationMinutes}m
                </span>
              </div>

              {post.imageUrl && (
                <img
                  src={`http://localhost:8080${post.imageUrl}`}
                  alt="Session proof"
                  style={styles.image}
                />
              )}

              <div style={styles.cardBody}>
                {post.contentText && <p style={styles.content}>{post.contentText}</p>}

                {/* Like Button */}
                <div style={styles.actionsRow}>
                  <button
                    onClick={() => handleToggleLike(post.postId)}
                    style={{
                      ...styles.likeBtn,
                      color: post.likedByCurrentUser ? '#f43f5e' : 'var(--text-muted)'
                    }}
                  >
                    {post.likedByCurrentUser ? '♥' : '♡'} {post.likeCount}
                  </button>
                  <span style={styles.commentCount}>
                    {post.comments.length} {post.comments.length === 1 ? 'comment' : 'comments'}
                  </span>
                </div>

                {/* Comment Thread */}
                {post.comments.length > 0 && (
                  <div style={styles.commentsList}>
                    {post.comments.map((c) => (
                      <div key={c.commentId} style={styles.commentItem}>
                        <strong style={{ color: 'var(--text-primary)' }}>@{c.username}: </strong>
                        <span>{c.commentText}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Comment Form */}
                <form onSubmit={(e) => handleAddComment(e, post.postId)} style={styles.commentForm}>
                  <input
                    type="text"
                    placeholder="Encourage this villager..."
                    value={commentInputs[post.postId] || ''}
                    onChange={(e) =>
                      setCommentInputs((prev) => ({ ...prev, [post.postId]: e.target.value }))
                    }
                    style={styles.commentInput}
                  />
                  <button type="submit" style={styles.commentBtn}>Post</button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { maxWidth: '940px', margin: '0 auto', padding: '1.5rem 2rem 2rem' },
  headerBlock: { marginBottom: '1.25rem' },
  heading: { margin: '0 0 0.25rem', color: 'var(--text-primary)', fontSize: '1.35rem', fontWeight: '600' },
  subheading: { margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' },
  empty: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    color: 'var(--text-muted)'
  },
  masonry: {
    columnCount: 2,
    columnGap: '1rem'
  },
  card: {
    breakInside: 'avoid',
    marginBottom: '1rem',
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-card)'
  },
  cardTopBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.55rem 0.9rem',
    backgroundColor: 'var(--bg-card-header)',
    borderBottom: '1px solid var(--border-color)'
  },
  image: { width: '100%', display: 'block', maxHeight: '340px', objectFit: 'cover' },
  cardBody: { padding: '0.9rem' },
  username: { fontWeight: '600', color: 'var(--text-primary)', fontSize: '0.9rem' },
  skillBadge: {
    fontSize: '0.76rem',
    padding: '0.18rem 0.6rem',
    borderRadius: '999px',
    backgroundColor: 'var(--badge-bg)',
    color: 'var(--badge-text)',
    fontWeight: '600'
  },
  content: { margin: '0 0 0.85rem', color: 'var(--text-secondary)', lineHeight: 1.45, fontSize: '0.93rem' },
  actionsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    paddingTop: '0.55rem',
    borderTop: '1px solid var(--border-color)'
  },
  likeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1rem',
    cursor: 'pointer',
    padding: 0,
    fontWeight: 'bold'
  },
  commentCount: { fontSize: '0.84rem', color: 'var(--text-muted)' },
  commentsList: { marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  commentItem: {
    fontSize: '0.84rem',
    backgroundColor: 'var(--bg-subtle)',
    color: 'var(--text-secondary)',
    padding: '0.45rem 0.65rem',
    borderRadius: '6px'
  },
  commentForm: { display: 'flex', gap: '0.5rem', marginTop: '0.75rem' },
  commentInput: {
    flex: 1,
    padding: '0.45rem 0.65rem',
    borderRadius: '6px',
    border: '1px solid var(--border-strong)',
    backgroundColor: 'var(--bg-input)',
    color: 'var(--text-primary)',
    fontSize: '0.85rem'
  },
  commentBtn: {
    padding: '0.45rem 0.85rem',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: 'var(--accent)',
    color: 'var(--accent-text)',
    fontWeight: '600',
    fontSize: '0.84rem',
    cursor: 'pointer'
  }
};