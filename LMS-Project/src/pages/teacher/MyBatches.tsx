import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Users,
  Calendar,
  Eye,
  Edit,
  Plus,
  Clock,
  TrendingUp,
  BookOpen,
  Loader2,
} from 'lucide-react';
import { apiService } from '@/services/api';
import { useToast } from '@/hooks/use-toast';
import StudentProgress from '@/components/StudentProgress';
import type { Batch } from '@/types';
import { useBatchSync, useBatchUpdateListener } from '@/hooks/useBatchSync';

const MyBatches: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  // Enable automatic batch synchronization - DISABLED (causing infinite re-renders)
  // useBatchSync(true, 30000); // Auto-sync every 30 seconds

  const fetchBatches = useCallback(async () => {
      try {
        setLoading(true);
        console.log('Fetching teacher batches...');
        const response = await apiService.getMyTeacherBatches();
        console.log('Teacher batches response:', response);
        
        if (response?.data && Array.isArray(response.data)) {
          console.log('Batches array:', response.data);
          const validBatches = response.data
            .filter(batch => batch && typeof batch === 'object' && (batch.id || batch._id))
            .map(batch => ({
              ...batch,
              _id: batch._id || batch.id?.toString() || '',
              id: batch.id || batch._id,
              name: batch.name || '',
              subject: batch.subject || '',
              students: Array.isArray(batch.students) ? batch.students : [],
              schedule: Array.isArray(batch.schedule) ? batch.schedule : [],
              studentLimit: batch.studentLimit || 30
            }));
          console.log('Valid batches after filter:', validBatches);
          setBatches(validBatches);
        } else {
          console.warn('Invalid response format:', response);
          setBatches([]);
        }
      } catch (error) {
        console.error('Failed to fetch batches:', error);
        setBatches([]);
        toast({
          title: 'Error',
          description: 'Failed to load batches',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    }, [toast]);

  useEffect(() => {
    void fetchBatches();
  }, [fetchBatches]);

  // Listen for batch updates from Admin or other dashboards - DISABLED
  // useBatchUpdateListener(useCallback(() => {
  //   console.warn('🔔 Batch update detected in Teacher dashboard - refreshing data...');
  //   void fetchBatches();
  // }, [fetchBatches]));

  const handleCreateBatch = () => {
    navigate('/teacher/batches/create');
  };

  const handleViewDetails = (batchId: string) => {
    navigate(`/teacher/batches/${batchId}`);
  };

  const handleManageBatch = (batchId: string) => {
    navigate(`/teacher/batches/${batchId}/manage`);
  };

  const handleStartClass = (batchId: string) => {
    navigate(`/teacher/live-class/${batchId}`);
  };

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
        <div className='text-center'>
          <Loader2 className='w-12 h-12 animate-spin mx-auto mb-4 text-purple-500' />
          <h2 className='text-xl font-semibold mb-2'>Loading Batches</h2>
          <p className='text-gray-600'>Fetching your batch data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50 p-6'>
      <div className='mb-8'>
        <div className='bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-700 rounded-2xl p-8 text-white shadow-2xl'>
          <div className='flex items-center justify-between'>
            <div>
              <h1 className='text-3xl font-bold mb-2'>My Batches</h1>
              <p className='text-purple-100 text-lg'>Manage and monitor your active batches</p>
            </div>
            <Button
              className='bg-white text-purple-600 hover:bg-gray-100'
              onClick={handleCreateBatch}
            >
              <Plus className='h-4 w-4 mr-2' />
              Create New Batch
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue='overview' className='space-y-6'>
        <TabsList className='grid w-full grid-cols-2 bg-white border border-gray-200'>
          <TabsTrigger value='overview' className='data-[state=active]:bg-purple-600'>
            Batch Overview
          </TabsTrigger>
          <TabsTrigger value='progress' className='data-[state=active]:bg-purple-600'>
            Student Progress
          </TabsTrigger>
        </TabsList>

        <TabsContent value='overview' className='space-y-6'>
          {/* Batch Overview Content */}
          <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
            {/* Batches List */}
            <div className='lg:col-span-2 space-y-6'>
              {batches.length === 0 ? (
                <Card className='border-0 shadow-xl bg-white'>
                  <CardContent className='text-center py-12'>
                    <BookOpen className='w-16 h-16 mx-auto mb-4 text-gray-400' />
                    <h3 className='text-xl font-semibold mb-2'>No batches yet</h3>
                    <p className='text-gray-600 mb-6'>
                      You haven't created any batches yet. Create your first batch to get started.
                    </p>
                    <Button
                      className='bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700'
                      onClick={handleCreateBatch}
                    >
                      <Plus className='h-4 w-4 mr-2' />
                      Create Your First Batch
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                batches.filter(batch => batch && (batch._id || batch.id) && batch.name).map(batch => (
                  <Card
                    key={batch._id || batch.id}
                    className='border-0 shadow-xl bg-white hover:shadow-2xl transition-all duration-300'
                  >
                    <CardHeader className='flex flex-row items-center justify-between'>
                      <div>
                        <CardTitle className='flex items-center gap-2 text-purple-600'>
                          <BookOpen className='w-5 h-5' />
                          {batch.name}
                        </CardTitle>
                        <CardDescription className='text-gray-600'>
                          {batch.course?.title || batch.subject || 'Course'}
                        </CardDescription>
                      </div>
                      <Badge className='bg-green-100 text-green-700'>Active</Badge>
                    </CardHeader>
                    <CardContent>
                      <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-4'>
                        <div className='space-y-2'>
                          <div className='flex items-center gap-2 text-sm text-gray-600'>
                            <Users className='h-4 w-4' />
                            <span>{batch.studentCount || batch.students?.length || 0} students enrolled</span>
                          </div>
                          <div className='flex items-center gap-2 text-sm text-gray-600'>
                            <Calendar className='h-4 w-4' />
                            <span>Schedule: {typeof batch.schedule === 'string' ? batch.schedule.toUpperCase() : 'Not set'}</span>
                          </div>
                        </div>
                        <div className='space-y-2'>
                          <div className='flex items-center gap-2 text-sm text-gray-600'>
                            <Clock className='h-4 w-4' />
                            <span>Limit: {batch.studentLimit || 30} students</span>
                          </div>
                          {batch.teacher && (
                            <div className='flex items-center gap-2 text-sm text-gray-600'>
                              <TrendingUp className='h-4 w-4' />
                              <span>Teacher: {batch.teacher.name}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className='flex gap-2'>
                        <Button
                          variant='outline'
                          className='border-gray-300 text-gray-600 hover:bg-gray-50'
                          onClick={() => {
                            handleViewDetails(batch._id);
                          }}
                        >
                          <Eye className='h-4 w-4 mr-2' />
                          View Details
                        </Button>
                        <Button
                          className='bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700'
                          onClick={() => {
                            handleManageBatch(batch._id);
                          }}
                        >
                          <Edit className='h-4 w-4 mr-2' />
                          Manage Batch
                        </Button>
                        {(batch.schedule?.length || 0) > 0 && (
                          <Button
                            variant='outline'
                            className='border-green-300 text-green-600 hover:bg-green-50'
                            onClick={() => {
                              handleStartClass(batch._id);
                            }}
                          >
                            <Calendar className='h-4 w-4 mr-2' />
                            Start Class
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Summary Sidebar */}
            <div className='space-y-6'>
              <Card className='border-0 shadow-xl bg-white'>
                <CardHeader>
                  <CardTitle className='text-purple-600'>Batch Summary</CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='flex justify-between items-center'>
                    <span className='text-gray-600'>Total Batches</span>
                    <span className='text-2xl font-bold text-gray-900'>{batches.length}</span>
                  </div>
                  <div className='flex justify-between items-center'>
                    <span className='text-gray-600'>Total Students</span>
                    <span className='text-2xl font-bold text-gray-900'>
                      {batches.reduce((acc, batch) => acc + (batch.students?.length || 0), 0)}
                    </span>
                  </div>
                  <div className='flex justify-between items-center'>
                    <span className='text-gray-600'>Active Schedules</span>
                    <span className='text-2xl font-bold text-gray-900'>
                      {batches.reduce((acc, batch) => acc + (batch.schedule?.length || 0), 0)}
                    </span>
                  </div>
                  <div className='flex justify-between items-center'>
                    <span className='text-gray-600'>Avg Batch Size</span>
                    <span className='text-2xl font-bold text-gray-900'>
                      {batches.length > 0
                        ? Math.round(
                            batches.reduce((acc, batch) => acc + (batch.students?.length || 0), 0) /
                              batches.length
                          )
                        : 0}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value='progress'>
          <StudentProgress />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MyBatches;
