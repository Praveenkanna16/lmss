import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Calendar, Clock, Users, Video, Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import { apiService } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

interface ScheduleItem {
  id: string;
  date: string;
  day: string;
  classes: {
    id: string;
    time: string;
    batchName: string;
    subject: string;
    studentsCount: number;
    type: string;
  }[];
}

const Schedule: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [schedulingLoading, setSchedulingLoading] = useState(false);
  const [batches, setBatches] = useState<any[]>([]);
  const [scheduleForm, setScheduleForm] = useState({
    batchId: '',
    startTime: '',
    endTime: '',
    topic: '',
    description: '',
    meetingType: 'live',
    meetingLink: '',
    maxParticipants: 50,
  });

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        setLoading(true);
        const response = await apiService.getMyTeacherBatches();
        if (response && response.success && response.data && Array.isArray(response.data)) {
          // Store ALL batches for the dropdown (not filtered) and ensure valid IDs
          const validBatches = response.data.filter(
            (batch: any) =>
              batch?._id &&
              typeof batch._id === 'string' &&
              batch._id.trim() !== '' &&
              batch.name &&
              batch.course?.title
          );
          setBatches(validBatches);

          // Transform the batch data into schedule format (only show batches with schedules)
          const transformedSchedule: ScheduleItem[] = [];

          // Get today's date and next few days
          const today = new Date();
          const dates = [];
          for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            dates.push(date);
          }

          dates.forEach((date, index) => {
            const dayName =
              index === 0
                ? 'Today'
                : index === 1
                  ? 'Tomorrow'
                  : date.toLocaleDateString('en-US', { weekday: 'long' });

            // Find batches with schedules for this date
            const dayBatches = validBatches.filter((batch: any) => {
              return batch.schedule?.some((schedule: any) => {
                const scheduleDate = new Date(schedule.startTime);
                return scheduleDate.toDateString() === date.toDateString();
              });
            });

            if (dayBatches.length > 0) {
              const classes = dayBatches.map((batch: any) => {
                const schedule = batch.schedule.find((s: any) => {
                  const scheduleDate = new Date(s.startTime);
                  return scheduleDate.toDateString() === date.toDateString();
                });

                return {
                  id: batch._id,
                  time: schedule
                    ? `${new Date(schedule.startTime).toLocaleTimeString()} - ${new Date(schedule.endTime).toLocaleTimeString()}`
                    : 'TBD',
                  batchName: batch.name,
                  subject: batch.course.title,
                  studentsCount: batch.students.length,
                  type: 'live',
                };
              });

              transformedSchedule.push({
                id: date.toISOString().split('T')[0],
                date: date.toISOString().split('T')[0],
                day: dayName,
                classes,
              });
            }
          });

          setScheduleItems(transformedSchedule);
        }
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to load schedule',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    void fetchSchedule();
  }, [toast]);

  const handleStartClass = (batchId: string) => {
    navigate(`/teacher/live-class/${batchId}`);
  };

  const handleEditClass = (batchId: string) => {
    // TODO: Implement edit functionality
    toast({
      title: 'Edit',
      description: 'Edit functionality coming soon',
    });
  };

  const handleScheduleClass = () => {
    // Set default times (1 hour from now)
    const now = new Date();
    const startTime = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 1 hour duration

    setScheduleForm({
      ...scheduleForm,
      startTime: startTime.toISOString().slice(0, 16),
      endTime: endTime.toISOString().slice(0, 16),
    });
    setShowScheduleModal(true);
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      scheduleForm.batchId === 'no-batches' ||
      !scheduleForm.batchId ||
      !scheduleForm.startTime ||
      !scheduleForm.endTime ||
      !scheduleForm.topic
    ) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields (Batch, Start Time, End Time, Topic)',
        variant: 'destructive',
      });
      return;
    }

    // Validate times
    const startTime = new Date(scheduleForm.startTime);
    const endTime = new Date(scheduleForm.endTime);

    if (endTime <= startTime) {
      toast({
        title: 'Error',
        description: 'End time must be after start time',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSchedulingLoading(true);
      await apiService.createSchedule({
        batchId: scheduleForm.batchId,
        startTime: scheduleForm.startTime,
        endTime: scheduleForm.endTime,
        topic: scheduleForm.topic,
        description: scheduleForm.description,
        meetingType: scheduleForm.meetingType,
        meetingLink: scheduleForm.meetingLink,
        maxParticipants: scheduleForm.maxParticipants,
      });

      toast({
        title: 'Success',
        description: 'Class scheduled successfully',
      });

      // Reset form and close modal
      setScheduleForm({
        batchId: '',
        startTime: '',
        endTime: '',
        topic: '',
        description: '',
        meetingType: 'live',
        meetingLink: '',
        maxParticipants: 50,
      });
      setShowScheduleModal(false);

      // Refresh schedule
      window.location.reload();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to schedule class',
        variant: 'destructive',
      });
    } finally {
      setSchedulingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
        <div className='text-center'>
          <Loader2 className='w-12 h-12 animate-spin mx-auto mb-4 text-blue-500' />
          <h2 className='text-xl font-semibold mb-2'>Loading Schedule</h2>
          <p className='text-gray-600'>Fetching your class schedule...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50 p-6'>
      <div className='mb-8'>
        <div className='bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 rounded-2xl p-8 text-white shadow-2xl'>
          <div className='flex items-center justify-between'>
            <div>
              <h1 className='text-3xl font-bold mb-2'>My Schedule</h1>
              <p className='text-blue-100 text-lg'>View and manage your class schedule</p>
            </div>
            <Button
              className='bg-white text-blue-600 hover:bg-gray-100'
              onClick={handleScheduleClass}
            >
              <Plus className='h-4 w-4 mr-2' />
              Schedule Class
            </Button>
          </div>
        </div>
      </div>

      <div className='space-y-6'>
        {scheduleItems.length === 0 ? (
          <Card className='border-0 shadow-xl bg-white'>
            <CardContent className='text-center py-12'>
              <Calendar className='w-16 h-16 mx-auto mb-4 text-gray-400' />
              <h3 className='text-xl font-semibold mb-2'>No classes scheduled</h3>
              <p className='text-gray-600 mb-6'>You haven't scheduled any classes yet.</p>
              <Button
                className='bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
                onClick={handleScheduleClass}
              >
                <Plus className='h-4 w-4 mr-2' />
                Schedule Your First Class
              </Button>
            </CardContent>
          </Card>
        ) : (
          scheduleItems.map(day => (
            <Card
              key={day.id}
              className='border-0 shadow-xl bg-white hover:shadow-2xl transition-all duration-300'
            >
              <CardHeader>
                <CardTitle className='flex items-center gap-2 text-blue-600'>
                  <Calendar className='w-5 h-5' />
                  {day.day} - {new Date(day.date).toLocaleDateString()}
                </CardTitle>
                <CardDescription className='text-gray-600'>
                  {day.classes.length} class{day.classes.length !== 1 ? 'es' : ''} scheduled
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                {day.classes.map(cls => (
                  <div
                    key={cls.id}
                    className='bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200 hover:shadow-lg transition-all duration-200'
                  >
                    <div className='flex items-center justify-between'>
                      <div className='flex-1'>
                        <div className='flex items-center gap-2 mb-2'>
                          <h4 className='font-semibold text-gray-900'>{cls.batchName}</h4>
                          <Badge className='bg-green-100 text-green-700'>{cls.type}</Badge>
                        </div>
                        <p className='text-sm text-gray-600 mb-1'>{cls.subject}</p>
                        <div className='flex items-center gap-4 text-sm text-gray-500'>
                          <span className='flex items-center gap-1'>
                            <Clock className='h-3 w-3' />
                            {cls.time}
                          </span>
                          <span className='flex items-center gap-1'>
                            <Users className='h-3 w-3' />
                            {cls.studentsCount} students
                          </span>
                        </div>
                      </div>
                      <div className='flex gap-2'>
                        <Button
                          variant='outline'
                          className='border-gray-300 text-gray-600 hover:bg-gray-50'
                          size='sm'
                          onClick={() => {
                            handleEditClass(cls.id);
                          }}
                        >
                          <Edit className='h-4 w-4 mr-2' />
                          Edit
                        </Button>
                        <Button
                          className='bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
                          size='sm'
                          onClick={() => {
                            handleStartClass(cls.id);
                          }}
                        >
                          <Video className='h-4 w-4 mr-2' />
                          Start Class
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Schedule Class Modal */}
      <Dialog open={showScheduleModal} onOpenChange={setShowScheduleModal}>
        <DialogContent className='sm:max-w-[600px]'>
          <DialogHeader>
            <DialogTitle>Schedule New Class</DialogTitle>
            <DialogDescription>
              Schedule a new class for one of your batches. Fill in all the details below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleScheduleSubmit}>
            <div className='grid gap-4 py-4 max-h-[400px] overflow-y-auto'>
              <div className='grid grid-cols-4 items-center gap-4'>
                <Label htmlFor='batch' className='text-right'>
                  Batch *
                </Label>
                <Select
                  value={scheduleForm.batchId}
                  onValueChange={value => {
                    setScheduleForm({ ...scheduleForm, batchId: value });
                  }}
                >
                  <SelectTrigger className='col-span-3'>
                    <SelectValue placeholder='Select a batch' />
                  </SelectTrigger>
                  <SelectContent>
                    {batches.length === 0 ? (
                      <SelectItem value='no-batches' disabled>
                        No batches available
                      </SelectItem>
                    ) : (
                      batches
                        .filter(
                          (batch: any) =>
                            batch._id && typeof batch._id === 'string' && batch._id.trim() !== ''
                        )
                        .map((batch: any) => (
                          <SelectItem key={batch._id} value={batch._id}>
                            {batch.name} - {batch.course.title} ({batch.students.length} students)
                          </SelectItem>
                        ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className='grid grid-cols-4 items-center gap-4'>
                <Label htmlFor='topic' className='text-right'>
                  Topic *
                </Label>
                <Input
                  id='topic'
                  value={scheduleForm.topic}
                  onChange={e => {
                    setScheduleForm({ ...scheduleForm, topic: e.target.value });
                  }}
                  placeholder='Class topic or title'
                  className='col-span-3'
                />
              </div>

              <div className='grid grid-cols-4 items-center gap-4'>
                <Label htmlFor='description' className='text-right'>
                  Description
                </Label>
                <Input
                  id='description'
                  value={scheduleForm.description}
                  onChange={e => {
                    setScheduleForm({ ...scheduleForm, description: e.target.value });
                  }}
                  placeholder='Brief description of the class'
                  className='col-span-3'
                />
              </div>

              <div className='grid grid-cols-4 items-center gap-4'>
                <Label htmlFor='startTime' className='text-right'>
                  Start Time *
                </Label>
                <Input
                  id='startTime'
                  type='datetime-local'
                  value={scheduleForm.startTime}
                  onChange={e => {
                    setScheduleForm({ ...scheduleForm, startTime: e.target.value });
                  }}
                  className='col-span-3'
                />
              </div>

              <div className='grid grid-cols-4 items-center gap-4'>
                <Label htmlFor='endTime' className='text-right'>
                  End Time *
                </Label>
                <Input
                  id='endTime'
                  type='datetime-local'
                  value={scheduleForm.endTime}
                  onChange={e => {
                    setScheduleForm({ ...scheduleForm, endTime: e.target.value });
                  }}
                  className='col-span-3'
                />
              </div>

              <div className='grid grid-cols-4 items-center gap-4'>
                <Label htmlFor='meetingType' className='text-right'>
                  Meeting Type
                </Label>
                <Select
                  value={scheduleForm.meetingType}
                  onValueChange={value => {
                    setScheduleForm({ ...scheduleForm, meetingType: value });
                  }}
                >
                  <SelectTrigger className='col-span-3'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='live'>Live Class</SelectItem>
                    <SelectItem value='recorded'>Recorded Session</SelectItem>
                    <SelectItem value='webinar'>Webinar</SelectItem>
                    <SelectItem value='workshop'>Workshop</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className='grid grid-cols-4 items-center gap-4'>
                <Label htmlFor='meetingLink' className='text-right'>
                  Meeting Link
                </Label>
                <Input
                  id='meetingLink'
                  value={scheduleForm.meetingLink}
                  onChange={e => {
                    setScheduleForm({ ...scheduleForm, meetingLink: e.target.value });
                  }}
                  placeholder='Zoom, Google Meet, or other meeting link'
                  className='col-span-3'
                />
              </div>

              <div className='grid grid-cols-4 items-center gap-4'>
                <Label htmlFor='maxParticipants' className='text-right'>
                  Max Participants
                </Label>
                <Input
                  id='maxParticipants'
                  type='number'
                  min={1}
                  max={1000}
                  value={scheduleForm.maxParticipants}
                  onChange={e => {
                    setScheduleForm({
                      ...scheduleForm,
                      maxParticipants: parseInt(e.target.value) || 50,
                    });
                  }}
                  className='col-span-3'
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => {
                  setShowScheduleModal(false);
                }}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={schedulingLoading}>
                {schedulingLoading ? (
                  <>
                    <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                    Scheduling...
                  </>
                ) : (
                  'Schedule Class'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Schedule;
