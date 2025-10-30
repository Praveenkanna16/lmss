import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Settings, User, Shield, Bell, CreditCard, Camera, Edit, Save, Key } from 'lucide-react';

const SettingsPage: React.FC = () => {
  // Mock data - replace with actual API calls
  const userProfile = {
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 (555) 123-4567',
    bio: 'Experienced mathematics teacher with 5+ years of online tutoring.',
    subjects: ['Mathematics', 'Physics'],
    experience: '5 years',
    qualifications: ['MSc Mathematics', 'Teaching Certificate'],
    bankAccount: '**** **** **** 1234',
    upiId: 'john@upi',
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-black p-6'>
      <div className='mb-8'>
        <div className='bg-gradient-to-br from-gray-800 via-slate-800 to-zinc-900 rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden'>
          <div className='absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.1)_0%,_transparent_70%)]'></div>
          <div className='flex items-center justify-between relative z-10'>
            <div>
              <h1 className='text-3xl font-bold mb-2'>Settings</h1>
              <p className='text-gray-100 text-lg'>Manage your profile and preferences</p>
            </div>
            <Button className='bg-gradient-to-r from-gray-600 to-slate-600 hover:from-gray-700 hover:to-slate-700'>
              <Save className='h-4 w-4 mr-2' />
              Save Changes
            </Button>
          </div>
        </div>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
        {/* Profile Settings */}
        <div className='lg:col-span-2 space-y-6'>
          <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:border-gray-500 transition-all duration-300'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-gray-200'>
                <User className='w-5 h-5' />
                Profile Information
              </CardTitle>
              <CardDescription className='text-gray-300'>
                Update your personal details
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex items-center gap-4'>
                <div className='w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center'>
                  <span className='text-2xl font-bold text-white'>JD</span>
                </div>
                <div className='flex-1'>
                  <Button
                    variant='outline'
                    className='border-gray-600 text-gray-300 hover:bg-gray-700'
                  >
                    <Camera className='h-4 w-4 mr-2' />
                    Change Photo
                  </Button>
                </div>
              </div>

              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-300 mb-2'>Full Name</label>
                  <input
                    type='text'
                    defaultValue={userProfile.name}
                    className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-gray-500'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-300 mb-2'>Email</label>
                  <input
                    type='email'
                    defaultValue={userProfile.email}
                    className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-gray-500'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-300 mb-2'>Phone</label>
                  <input
                    type='tel'
                    defaultValue={userProfile.phone}
                    className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-gray-500'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-300 mb-2'>Experience</label>
                  <input
                    type='text'
                    defaultValue={userProfile.experience}
                    className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-gray-500'
                  />
                </div>
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>Bio</label>
                <textarea
                  rows={3}
                  defaultValue={userProfile.bio}
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-gray-500'
                  placeholder='Tell students about yourself...'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>Subjects</label>
                <div className='flex flex-wrap gap-2'>
                  {userProfile.subjects.map((subject, index) => (
                    <Badge key={index} className='bg-blue-600 text-white'>
                      {subject}
                    </Badge>
                  ))}
                  <Button
                    variant='outline'
                    className='border-gray-600 text-gray-300 hover:bg-gray-700'
                    size='sm'
                  >
                    <Edit className='h-4 w-4 mr-2' />
                    Edit
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:border-gray-500 transition-all duration-300'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-gray-200'>
                <Shield className='w-5 h-5' />
                Security
              </CardTitle>
              <CardDescription className='text-gray-300'>
                Manage your account security
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <Button className='w-full justify-start bg-gradient-to-r from-gray-700 to-gray-600 hover:from-gray-600 hover:to-gray-500'>
                <Key className='h-4 w-4 mr-2' />
                Change Password
              </Button>
              <Button
                variant='outline'
                className='w-full justify-start border-gray-600 text-gray-300 hover:bg-gray-700'
              >
                Enable Two-Factor Authentication
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className='space-y-6'>
          <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:border-gray-500 transition-all duration-300'>
            <CardHeader>
              <CardTitle className='text-gray-200'>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className='space-y-3'>
              <Button
                className='w-full justify-start bg-gradient-to-r from-gray-700 to-gray-600 hover:from-gray-600 hover:to-gray-500'
                size='sm'
              >
                <Bell className='h-4 w-4 mr-2' />
                Notification Settings
              </Button>
              <Button
                className='w-full justify-start border-gray-600 text-gray-300 hover:bg-gray-700'
                variant='outline'
                size='sm'
              >
                <CreditCard className='h-4 w-4 mr-2' />
                Payment Methods
              </Button>
              <Button
                className='w-full justify-start border-gray-600 text-gray-300 hover:bg-gray-700'
                variant='outline'
                size='sm'
              >
                <Settings className='h-4 w-4 mr-2' />
                App Preferences
              </Button>
            </CardContent>
          </Card>

          <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:border-gray-500 transition-all duration-300'>
            <CardHeader>
              <CardTitle className='text-gray-200'>Account Status</CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex justify-between items-center'>
                <span className='text-gray-300'>Email Verified</span>
                <Badge className='bg-green-600 text-white'>Verified</Badge>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-gray-300'>Phone Verified</span>
                <Badge className='bg-green-600 text-white'>Verified</Badge>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-gray-300'>Account Status</span>
                <Badge className='bg-green-600 text-white'>Active</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
