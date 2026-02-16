import React, { useState, useEffect } from 'react';
import type { BusinessProfile } from '../types';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { Button } from './ui/Button';

interface BusinessProfileFormProps {
  onProfileUpdate: (profile: BusinessProfile) => void;
  initialProfile?: BusinessProfile | null;
}

export const BusinessProfileForm: React.FC<BusinessProfileFormProps> = ({ onProfileUpdate, initialProfile }) => {
  const [profile, setProfile] = useState<BusinessProfile>(initialProfile || {
    name: '',
    type: '',
    address: '',
    phone: '',
    tone: '',
    zip: '',
    city: '',
  });

  useEffect(() => {
    if (initialProfile) {
        setProfile(initialProfile);
    }
  }, [initialProfile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onProfileUpdate(profile);
    alert('Profile saved successfully!');
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-text-primary">Your Business Profile</h2>
      <p className="text-text-secondary mb-6">This information helps the AI generate perfectly tailored content for your local business.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Business Name</label>
                <Input name="name" value={profile.name} onChange={handleChange} placeholder="e.g., Apex Plumbers" required />
            </div>
            <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Business Type</label>
                <Input name="type" value={profile.type} onChange={handleChange} placeholder="e.g., Plumbing Services" required />
            </div>
        </div>
        <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Address</label>
            <Input name="address" value={profile.address} onChange={handleChange} placeholder="e.g., 123 Main St" required />
        </div>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">City</label>
                <Input name="city" value={profile.city} onChange={handleChange} placeholder="e.g., San Francisco" required />
            </div>
            <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">ZIP Code</label>
                <Input name="zip" value={profile.zip} onChange={handleChange} placeholder="e.g., 94105" required />
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Phone Number</label>
                <Input name="phone" value={profile.phone} onChange={handleChange} placeholder="e.g., (555) 123-4567" required />
            </div>
            <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Brand Tone</label>
                <Input name="tone" value={profile.tone} onChange={handleChange} placeholder="e.g., Friendly and Professional" required />
            </div>
        </div>
        <div className="flex justify-end pt-4">
            <Button type="submit">Save Profile</Button>
        </div>
      </form>
    </Card>
  );
};
