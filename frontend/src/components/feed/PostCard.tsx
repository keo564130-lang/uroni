import React from 'react';
import { Heart, MessageCircle, Share2, MoreHorizontal } from 'lucide-react';
import api from '../../api/axios';

interface PostProps {
  post: {
    id: number;
    content?: string;
    image_url?: string;
    created_at: string;
    owner: {
      username: string;
      avatar_url?: string;
    };
    likes_count: number;
    comments_count: number; // We might need to adjust API to return this or length of comments
  };
  onLike?: () => void;
}

const PostCard: React.FC<PostProps> = ({ post }) => {
  const [liked, setLiked] = React.useState(false);
  const [likesCount, setLikesCount] = React.useState(post.likes_count);

  const handleLike = async () => {
    try {
      const response = await api.post(`/posts/${post.id}/like`);
      if (response.data.message === 'liked') {
        setLiked(true);
        setLikesCount(prev => prev + 1);
      } else {
        setLiked(false);
        setLikesCount(prev => prev - 1);
      }
    } catch (error) {
      console.error("Error liking post", error);
    }
  };

  return (
    <div className="card" style={{ marginBottom: '1.5rem', padding: '0' }}>
      <div style={{ padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            borderRadius: 'var(--radius-full)', 
            backgroundColor: '#E0E7FF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 600,
            color: 'var(--color-primary)'
          }}>
            {post.owner.username[0].toUpperCase()}
          </div>
          <div>
            <h3 style={{ fontWeight: 600, fontSize: '0.95rem' }}>{post.owner.username}</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
              {new Date(post.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
        <button style={{ color: 'var(--color-text-secondary)' }}>
          <MoreHorizontal size={20} />
        </button>
      </div>

      {post.content && (
        <div style={{ padding: '0 1rem 1rem', fontSize: '0.95rem', lineHeight: '1.5' }}>
          {post.content}
        </div>
      )}

      {post.image_url && (
        <div style={{ width: '100%', backgroundColor: '#F3F4F6' }}>
            {/* Real image would go here. For now we just check if it's a valid URL or just display a placeholder if mock */}
            <img 
              src={post.image_url} 
              alt="Post content" 
              style={{ width: '100%', height: 'auto', display: 'block' }}
              onError={(e) => {
                  // Fallback if image fails
                  (e.target as HTMLImageElement).style.display = 'none';
              }} 
            />
        </div>
      )}

      <div style={{ padding: '1rem', borderTop: '1px solid var(--color-border)', display: 'flex', gap: '1.5rem' }}>
        <button 
          onClick={handleLike}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: liked ? 'var(--color-error)' : 'var(--color-text-secondary)' }}
        >
          <Heart size={20} fill={liked ? 'currentColor' : 'none'} />
          <span style={{ fontSize: '0.9rem' }}>{likesCount}</span>
        </button>
        <button style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-secondary)' }}>
          <MessageCircle size={20} />
          <span style={{ fontSize: '0.9rem' }}>Comment</span>
        </button>
         <button style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-secondary)', marginLeft: 'auto' }}>
          <Share2 size={20} />
        </button>
      </div>
    </div>
  );
};

export default PostCard;
