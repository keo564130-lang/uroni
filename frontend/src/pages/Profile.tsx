import { useAuth } from '../context/AuthContext';
import { CheckCircle, Edit2 } from 'lucide-react';

const ProfilePage = () => {
    const { user } = useAuth(); 
    
    // Type assertion or check
    const displayUser: any = user || { username: 'User', bio: 'No bio yet', is_verified: false, email: 'user@example.com' };

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div className="card" style={{ overflow: 'hidden' }}>
// ...
// ...
                        <p>{displayUser.bio || "Hello, I am using Uroni!"}</p>
                <div style={{ 
                    height: '120px', 
                    backgroundColor: '#E0E7FF', // Light Indigo background header
                    position: 'relative'
                }}>
                    <div style={{ 
                        position: 'absolute', 
                        bottom: '-40px', 
                        left: '2rem',
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        backgroundColor: 'white',
                        padding: '4px'
                    }}>
                        <div style={{ 
                            width: '100%', 
                            height: '100%', 
                            borderRadius: '50%', 
                            backgroundColor: 'var(--color-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '2rem',
                            fontWeight: 'bold',
                            color: 'white'
                        }}>
                            {displayUser.username[0].toUpperCase()}
                        </div>
                    </div>
                </div>
                
                <div style={{ paddingTop: '50px', paddingLeft: '2rem', paddingRight: '2rem', paddingBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                         <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{displayUser.username}</h1>
                            {displayUser.is_verified && <CheckCircle size={20} color="var(--color-primary)" fill="#E0E7FF" />}
                         </div>
                         <button className="btn btn-ghost" style={{ border: '1px solid var(--color-border)' }}>
                            <Edit2 size={16} style={{ marginRight: '0.5rem' }} />
                            Edit Profile
                         </button>
                    </div>
                    
                    <div style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
                        @{displayUser.username}
                    </div>
                    
                    <div style={{ marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>Bio</h3>
                        <p>{displayUser.bio || "Hello, I am using Uroni!"}</p>
                    </div>
                    
                     <div style={{ marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>Email</h3>
                        <p>{displayUser.email}</p>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
