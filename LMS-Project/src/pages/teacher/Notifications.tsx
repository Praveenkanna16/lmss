import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { apiService } from '@/services/api';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Bell,
  BellOff,
  CheckCircle,
  Trash2,
  Filter,
  Search,
  Calendar,
  Clock,
  Users,
  DollarSign,
  Settings,
  Volume2,
  VolumeX,
  Info,
  Target,
  Sparkles,
  BookOpen,
} from 'lucide-react';

const Notifications: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await apiService.getNotifications();
      setNotifications(response.length > 0 ? response : mockNotifications);
    } catch (error: any) {
      console.error('Failed to load notifications:', error);
      // Use mock data as fallback
      setNotifications(mockNotifications);
    } finally {
      setLoading(false);
    }
  };

  // Mock data fallback - remove when API is ready
  const mockNotifications = [
    {
      id: 1,
      title: 'New Student Enrolled',
      message: 'Sarah Johnson has enrolled in your Math Advanced batch. Welcome them to the class!',
      type: 'student_enrollment',
      priority: 'medium',
      read: false,
      timestamp: '2024-03-20T10:30:00Z',
      actionUrl: '/teacher/batches',
      actionText: 'View Batch',
      icon: Users,
      color: 'text-blue-600',
    },
    {
      id: 2,
      title: 'Class Completed Successfully',
      message:
        'Your Physics Fundamentals class ended with 18/20 students present. Great attendance!',
      type: 'class_completion',
      priority: 'high',
      read: false,
      timestamp: '2024-03-20T09:00:00Z',
      actionUrl: '/teacher/batches',
      actionText: 'View Class',
      icon: CheckCircle,
      color: 'text-green-600',
    },
    {
      id: 3,
      title: 'Payout Approved',
      message:
        'Your payout request of ₹15,000 has been approved and will be processed within 2-3 business days.',
      type: 'payout_approved',
      priority: 'high',
      read: true,
      timestamp: '2024-03-19T15:45:00Z',
      actionUrl: '/teacher/payouts',
      actionText: 'View Payouts',
      icon: DollarSign,
      color: 'text-green-600',
    },
    {
      id: 4,
      title: 'Upcoming Class Reminder',
      message:
        'Your Chemistry Basics class starts in 30 minutes. Make sure to prepare your materials.',
      type: 'class_reminder',
      priority: 'medium',
      read: true,
      timestamp: '2024-03-20T14:30:00Z',
      actionUrl: '/teacher/schedule',
      actionText: 'View Schedule',
      icon: Calendar,
      color: 'text-orange-600',
    },
  ];

  return (
    <Layout>
      <div className='space-y-6'>
        {/* Header */}
        <div className='bg-gradient-to-br from-blue-800 via-cyan-800 to-teal-900 rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden mb-8'>
          <div className='absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.1)_0%,_transparent_70%)]'></div>
          <div className='flex items-center justify-between relative z-10'>
            <div>
              <h1 className='text-3xl font-bold mb-2'>Notifications</h1>
              <p className='text-blue-100 text-lg'>Stay updated with your teaching activities</p>
            </div>
            <Button className='bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700'>
              <CheckCircle className='h-4 w-4 mr-2' />
              Mark All as Read
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className='mb-8 p-6 bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50'>
          <div className='flex flex-col md:flex-row gap-4 items-start md:items-center justify-between'>
            <div className='flex flex-col sm:flex-row gap-4 flex-1'>
              <div className='relative flex-1 max-w-md'>
                <Search className='absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                <Input
                  placeholder='Search notifications...'
                  value={searchTerm}
                  onChange={e => {
                    setSearchTerm(e.target.value);
                  }}
                  className='pl-12 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                />
              </div>

              <div className='flex gap-3 flex-wrap'>
                {[
                  'all',
                  'unread',
                  'student_enrollment',
                  'class_completion',
                  'payout_approved',
                  'class_reminder',
                ].map(filter => (
                  <Button
                    key={filter}
                    variant={selectedFilter === filter ? 'default' : 'outline'}
                    size='sm'
                    onClick={() => {
                      setSelectedFilter(filter);
                    }}
                    className={
                      selectedFilter === filter
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600'
                        : 'border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50/50 hover:text-blue-600'
                    }
                  >
                    {filter === 'all'
                      ? 'All'
                      : filter === 'unread'
                        ? 'Unread'
                        : filter.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </Button>
                ))}
              </div>
            </div>

            <div className='flex items-center gap-2'>
              <Button
                variant='outline'
                size='sm'
                onClick={() => {
                  setSoundEnabled(!soundEnabled);
                }}
                className={soundEnabled ? 'text-green-600 border-green-300' : 'text-gray-400'}
              >
                {soundEnabled ? (
                  <Volume2 className='w-4 h-4 mr-1' />
                ) : (
                  <VolumeX className='w-4 h-4 mr-1' />
                )}
                Sound
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={() => {
                  /* Mark all as read */
                }}
              >
                <CheckCircle className='w-4 h-4 mr-1' />
                Mark All Read
              </Button>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className='space-y-4'>
          {notifications
            .filter(notification => {
              const matchesSearch =
                notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                notification.message.toLowerCase().includes(searchTerm.toLowerCase());

              const matchesFilter =
                selectedFilter === 'all' ||
                (selectedFilter === 'unread' && !notification.read) ||
                selectedFilter === notification.type;

              return matchesSearch && matchesFilter;
            })
            .map(notification => (
              <Card
                key={notification.id}
                className={`border-0 shadow-xl backdrop-blur-sm transition-all duration-300 hover:border-blue-500 ${
                  !notification.read ? 'bg-blue-900/20 border-blue-700' : 'bg-gray-800/90'
                }`}
              >
                <CardContent className='p-6'>
                  <div className='flex items-start gap-4'>
                    <div
                      className={`w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-lg ${notification.color}`}
                    >
                      <notification.icon className='w-6 h-6' />
                    </div>
                    <div className='flex-1'>
                      <div className='flex items-start justify-between mb-3'>
                        <div className='flex-1'>
                          <h4 className='font-bold text-gray-900 mb-1 flex items-center gap-2 text-lg'>
                            {notification.title}
                            {!notification.read && (
                              <div className='w-3 h-3 bg-blue-500 rounded-full'></div>
                            )}
                          </h4>
                          <div className='flex items-center gap-2 mb-2'>
                            <Badge className='bg-blue-100 text-blue-800 text-xs'>
                              {notification.priority}
                            </Badge>
                            <span className='text-xs text-gray-500 flex items-center gap-1'>
                              <Clock className='w-4 h-4' />
                              {new Date(notification.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <div className='flex items-center gap-1'>
                          {!notification.read && (
                            <Button
                              variant='outline'
                              className='border-gray-600 text-gray-300 hover:bg-gray-700'
                              size='sm'
                            >
                              <CheckCircle className='w-4 h-4 mr-1' />
                              Mark as Read
                            </Button>
                          )}
                          <Button
                            variant='outline'
                            className='border-gray-600 text-gray-300 hover:bg-gray-700'
                            size='sm'
                          >
                            <Trash2 className='w-4 h-4 mr-1' />
                            Delete
                          </Button>
                        </div>
                      </div>

                      <p className='text-sm text-gray-600 mb-4'>{notification.message}</p>

                      {notification.actionText && (
                        <div className='flex items-center gap-2'>
                          <Button
                            size='sm'
                            className='bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white shadow-lg'
                            onClick={() => {
                              navigate(notification.actionUrl);
                            }}
                          >
                            {notification.actionText}
                          </Button>
                          <Button
                            size='sm'
                            variant='outline'
                            className='border-gray-300 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600'
                          >
                            View Details
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      </div>
    </Layout>
  );
};

export default Notifications;
