import React, { useState } from 'react';
import { Image, Send } from 'lucide-react';
import api from '../../api/axios';

interface CreatePostProps {
  onPostCreated: () => void;
}

const CreatePost: React.FC<CreatePostProps> = ({ onPostCreated }) => {
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageUrl.trim()) return;

    setLoading(true);
    try {
      await api.post('/posts/', {
        content,
        image_url: imageUrl || null
      });
      setContent('');
      setImageUrl('');
      onPostCreated();
    } catch (error) {
      console.error("Failed to create post", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ marginBottom: '2rem' }}>
      <form onSubmit={handleSubmit}>
        <textarea
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{
            width: '100%',
            border: 'none',
            outline: 'none',
            fontSize: '1rem',
            resize: 'none',
            minHeight: '80px',
            fontFamily: 'inherit'
          }}
        />
        
        {imageUrl && (
            <div style={{ marginTop: '0.5rem', padding: '0.5rem', backgroundColor: '#F3F4F6', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Image: {imageUrl}
                </span>
                <button type="button" onClick={() => setImageUrl('')} style={{ color: 'var(--color-error)' }}>&times;</button>
            </div>
        )}

        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginTop: '1rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--color-border)' 
        }}>
          <button 
            type="button"
            onClick={() => {
                const url = prompt("Enter image URL:");
                if(url) setImageUrl(url);
            }}
            style={{ color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}
          >
            <Image size={20} />
            Photo
          </button>
          
          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loading || (!content && !imageUrl)}
            style={{ opacity: (loading || (!content && !imageUrl)) ? 0.7 : 1 }}
          >
            {loading ? 'Posting...' : <><Send size={16} style={{ marginRight: '0.5rem' }} /> Post</>}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;
