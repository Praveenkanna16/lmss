import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Play, Download, Eye, Edit, Trash2, Plus, Clock, Calendar, Users } from 'lucide-react';

const RecordedContent: React.FC = () => {
  // Mock data - replace with actual API calls
  const recordedClasses = [
    {
      id: 1,
      title: 'Math Advanced - Session 12: Quadratic Equations',
      subject: 'Mathematics',
      batchName: 'Math Advanced',
      duration: '1h 15m',
      recordedDate: '2023-10-20',
      views: 45,
      downloads: 12,
      status: 'published',
    },
    {
      id: 2,
      title: "Physics Fundamentals - Session 8: Newton's Laws",
      subject: 'Physics',
      batchName: 'Physics Fundamentals',
      duration: '1h 30m',
      recordedDate: '2023-10-19',
      views: 38,
      downloads: 8,
      status: 'published',
    },
    {
      id: 3,
      title: 'Chemistry Basics - Session 6: Atomic Structure',
      subject: 'Chemistry',
      batchName: 'Chemistry Basics',
      duration: '1h 20m',
      recordedDate: '2023-10-18',
      views: 52,
      downloads: 15,
      status: 'draft',
    },
  ];

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-black p-6'>
      <div className='mb-8'>
        <div className='bg-gradient-to-br from-green-800 via-emerald-800 to-teal-900 rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden'>
          <div className='absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.1)_0%,_transparent_70%)]'></div>
          <div className='flex items-center justify-between relative z-10'>
            <div>
              <h1 className='text-3xl font-bold mb-2'>Recorded Content</h1>
              <p className='text-green-100 text-lg'>Manage your recorded classes and videos</p>
            </div>
            <Button className='bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'>
              <Plus className='h-4 w-4 mr-2' />
              Upload Recording
            </Button>
          </div>
        </div>
      </div>

      <div className='space-y-6'>
        {recordedClasses.map(recording => (
          <Card
            key={recording.id}
            className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:border-green-500 transition-all duration-300'
          >
            <CardHeader className='flex flex-row items-center justify-between'>
              <div>
                <CardTitle className='flex items-center gap-2 text-green-400'>
                  <Play className='w-5 h-5' />
                  {recording.title}
                </CardTitle>
                <CardDescription className='text-gray-300'>
                  {recording.subject} • {recording.batchName}
                </CardDescription>
              </div>
              <Badge
                className={
                  recording.status === 'published'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-600 text-gray-300'
                }
              >
                {recording.status}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4'>
                <div className='flex items-center gap-2 text-sm text-gray-300'>
                  <Clock className='h-4 w-4' />
                  <span>{recording.duration}</span>
                </div>
                <div className='flex items-center gap-2 text-sm text-gray-300'>
                  <Calendar className='h-4 w-4' />
                  <span>{new Date(recording.recordedDate).toLocaleDateString()}</span>
                </div>
                <div className='flex items-center gap-2 text-sm text-gray-300'>
                  <Eye className='h-4 w-4' />
                  <span>{recording.views} views</span>
                </div>
                <div className='flex items-center gap-2 text-sm text-gray-300'>
                  <Download className='h-4 w-4' />
                  <span>{recording.downloads} downloads</span>
                </div>
              </div>
              <div className='flex gap-2'>
                <Button className='bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'>
                  <Play className='h-4 w-4 mr-2' />
                  Watch Recording
                </Button>
                <Button
                  variant='outline'
                  className='border-gray-600 text-gray-300 hover:bg-gray-700'
                >
                  <Edit className='h-4 w-4 mr-2' />
                  Edit Details
                </Button>
                <Button
                  variant='outline'
                  className='border-gray-600 text-gray-300 hover:bg-gray-700'
                >
                  <Download className='h-4 w-4 mr-2' />
                  Download
                </Button>
                <Button variant='outline' className='border-red-600 text-red-400 hover:bg-red-900'>
                  <Trash2 className='h-4 w-4 mr-2' />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default RecordedContent;
