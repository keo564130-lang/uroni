import { useEffect, useState } from 'react';
import api from '../api/axios';
import CreatePost from '../components/feed/CreatePost';
import PostCard from '../components/feed/PostCard';

const FeedPage = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      const response = await api.get('/posts/');
      setPosts(response.data);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Your Feed</h1>
      
      <CreatePost onPostCreated={fetchPosts} />

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-secondary)' }}>
          Loading feed...
        </div>
      ) : (
        <>
          {posts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-secondary)', backgroundColor: '#F3F4F6', borderRadius: 'var(--radius-lg)' }}>
              No posts yet. Be the first to post something!
            </div>
          ) : (
            posts.map(post => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </>
      )}
    </div>
  );
};

export default FeedPage;
