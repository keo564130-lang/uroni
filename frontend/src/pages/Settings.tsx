import { useState } from 'react';
import { Shield, Smartphone, Globe, Battery, HelpCircle, HardDrive } from 'lucide-react';

const SettingsPage = () => {
  // const { logout } = useAuth(); // Unused for now
  const [activeTab, setActiveTab] = useState('privacy');

  const settingsItems = [
    { id: 'privacy', icon: Shield, label: 'Privacy & Security' },
    { id: 'devices', icon: Smartphone, label: 'Devices' },
    { id: 'data', icon: HardDrive, label: 'Data and Storage' },
    { id: 'language', icon: Globe, label: 'Language' },
    { id: 'energy', icon: Battery, label: 'Energy Saving' },
    { id: 'faq', icon: HelpCircle, label: 'Uroni Questions' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'privacy':
        return (
          <div>
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Privacy & Security</h3>
            <div className="card">
               <div style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>
                 <div style={{ fontWeight: 500 }}>Two-Step Verification</div>
                 <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Off</div>
               </div>
               <div style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>
                 <div style={{ fontWeight: 500 }}>Blocked Users</div>
                 <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>0 users</div>
               </div>
               <div style={{ padding: '1rem' }}>
                 <div style={{ fontWeight: 500 }}>Last Seen & Online</div>
                 <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Everybody</div>
               </div>
            </div>
          </div>
        );
      case 'devices':
        return (
           <div>
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Active Sessions</h3>
             <div className="card">
                <div style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '40px', height: '40px', backgroundColor: '#E0E7FF', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Smartphone size={24} color="var(--color-primary)" />
                    </div>
                    <div>
                        <div style={{ fontWeight: 600 }}>Uroni Web Client</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Chrome on Linux • Online</div>
                    </div>
                </div>
             </div>
           </div>
        );
      default:
        return (
             <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                Settings for {activeTab} coming soon.
             </div>
        );
    }
  };

  return (
    <div style={{ display: 'flex', gap: '2rem' }}>
      <div className="card" style={{ width: '250px', padding: '0.5rem' }}>
         {settingsItems.map(item => (
           <button
             key={item.id}
             onClick={() => setActiveTab(item.id)}
             style={{
               width: '100%',
               display: 'flex',
               alignItems: 'center',
               padding: '0.75rem 1rem',
               borderRadius: 'var(--radius-md)',
               backgroundColor: activeTab === item.id ? '#F3F4F6' : 'transparent',
               color: activeTab === item.id ? 'var(--color-text-main)' : 'var(--color-text-secondary)',
               fontWeight: activeTab === item.id ? 600 : 400,
               marginBottom: '0.25rem',
               textAlign: 'left'
             }}
           >
             <item.icon size={18} style={{ marginRight: '0.75rem' }} />
             {item.label}
           </button>
         ))}
      </div>
      
      <div style={{ flex: 1 }}>
        {renderContent()}
      </div>
    </div>
  );
};

export default SettingsPage;
