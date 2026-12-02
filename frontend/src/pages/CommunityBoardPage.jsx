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
    return <p style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>Loading Community Board...</p>;
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Community Board</h2>
      <p style={styles.subheading}>See what fellow villagers have been working on.</p>

      {posts.length === 0 ? (
        <div style={styles.empty}>
          No posts yet! Complete a Focus Session and upload your proof to be the first.
        </div>
      ) : (
        <div style={styles.masonry}>
          {posts.map((post) => (
            <div key={post.postId} style={styles.card}>
              {post.imageUrl && (
                <img
                  src={`http://localhost:8080${post.imageUrl}`}
                  alt="Session proof"
                  style={styles.image}
                />
              )}

              <div style={styles.cardBody}>
                <div style={styles.cardHeader}>
                  <span style={styles.username}>@{post.username}</span>
                  <span style={styles.skillBadge}>
                    #{post.skillName} • {post.durationMinutes}m
                  </span>
                </div>

                {post.contentText && <p style={styles.content}>{post.contentText}</p>}

                {/* Like Button */}
                <div style={styles.actionsRow}>
                  <button
                    onClick={() => handleToggleLike(post.postId)}
                    style={{
                      ...styles.likeBtn,
                      color: post.likedByCurrentUser ? '#f43f5e' : '#9ca3af'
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
                        <strong style={{ color: '#a78bfa' }}>@{c.username}: </strong>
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
  container: { maxWidth: '1000px', margin: '0 auto', padding: '2rem 1rem' },
  heading: { margin: '0 0 0.25rem', color: '#a78bfa' },
  subheading: { margin: '0 0 1.5rem', color: '#9ca3af', fontSize: '0.95rem' },
  empty: {
    textAlign: 'center', padding: '3rem', backgroundColor: '#1e1e2e',
    borderRadius: '12px', color: '#9ca3af'
  },
  masonry: {
    columnCount: 2,
    columnGap: '1.25rem'
  },
  card: {
    breakInside: 'avoid',
    marginBottom: '1.25rem',
    backgroundColor: '#1e1e2e',
    borderRadius: '14px',
    overflow: 'hidden',
    boxShadow: '0 6px 18px rgba(0,0,0,0.35)'
  },
  image: { width: '100%', display: 'block', maxHeight: '340px', objectFit: 'cover' },
  cardBody: { padding: '1rem' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' },
  username: { fontWeight: 'bold', color: '#f3f4f6' },
  skillBadge: {
    fontSize: '0.78rem', padding: '0.2rem 0.6rem', borderRadius: '999px',
    backgroundColor: '#2e2347', color: '#c4b5fd', fontWeight: 'bold'
  },
  content: { margin: '0 0 0.85rem', color: '#e5e7eb', lineHeight: 1.45, fontSize: '0.95rem' },
  actionsRow: {
    display: 'flex', alignItems: 'center', gap: '1rem',
    paddingTop: '0.5rem', borderTop: '1px solid #2a2a3c'
  },
  likeBtn: {
    background: 'none', border: 'none', fontSize: '1rem',
    cursor: 'pointer', padding: 0, fontWeight: 'bold'
  },
  commentCount: { fontSize: '0.85rem', color: '#9ca3af' },
  commentsList: { marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  commentItem: {
    fontSize: '0.85rem', backgroundColor: '#12121a', padding: '0.45rem 0.65rem', borderRadius: '6px'
  },
  commentForm: { display: 'flex', gap: '0.5rem', marginTop: '0.75rem' },
  commentInput: {
    flex: 1, padding: '0.45rem 0.65rem', borderRadius: '6px', border: '1px solid #374151',
    backgroundColor: '#12121a', color: '#fff', fontSize: '0.85rem'
  },
  commentBtn: {
    padding: '0.45rem 0.8rem', borderRadius: '6px', border: 'none',
    backgroundColor: '#7c3aed', color: '#fff', fontSize: '0.85rem', cursor: 'pointer'
  }
};