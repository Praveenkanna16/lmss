import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  Mail,
  MapPin,
  Briefcase,
  BookOpen,
  Eye,
  DollarSign,
} from 'lucide-react';
import { apiService } from '@/services/api';

interface StudentProfile {
  bio: string | null;
  location: string | null;
  company: string | null;
  website: string | null;
  linkedin: string | null;
  github: string | null;
}

interface Course {
  id: number;
  title: string;
  thumbnail: string;
}

interface Enrollment {
  id: number;
  status: string;
  progress: number;
  enrolledAt: string;
  batch: {
    id: number;
    name: string;
    Course: Course;
  };
}

interface Student {
  id: number;
  name: string;
  email: string;
  status: string;
  emailVerified: boolean;
  totalEnrollments: number;
  totalPaid: number;
  profile: StudentProfile | null;
  enrollments: Enrollment[];
  courses: Course[];
}

interface MyStudentsResponse {
  students: Student[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    hasMore: boolean;
  };
}

export default function TeacherMyStudents() {
  console.log('MyStudents component mounted');
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  
  console.log('MyStudents state:', { page, search });

  // Fetch teacher's students
  const { data, isLoading, error, refetch } = useQuery<MyStudentsResponse>({
    queryKey: ['teacher-students', page, search],
    queryFn: async () => {
      console.log('Fetching students...', { page, search });
      const response = await apiService.getMyStudents({
        page,
        limit: 20,
        ...(search && { search }),
      });
      
      console.log('Students API response:', response);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch students');
      }
      
      return response.data;
    },
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const handleSearch = () => {
    setPage(1);
    refetch();
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      active: 'bg-green-500 text-white',
      enrolled: 'bg-blue-500 text-white',
      completed: 'bg-purple-500 text-white',
      inactive: 'bg-gray-500 text-white',
    };
    return <Badge className={variants[status] || 'bg-gray-500'}>{status}</Badge>;
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 p-6'>
      <div className='max-w-7xl mx-auto space-y-6'>
        {/* Header */}
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            <div className='w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center'>
              <Users className='w-6 h-6 text-white' />
            </div>
            <div>
              <h1 className='text-3xl font-bold text-gray-900'>My Students</h1>
              <p className='text-gray-600'>View students enrolled in your courses</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          <Card>
            <CardHeader className='pb-2'>
              <CardTitle className='text-sm font-medium text-gray-600'>Total Students</CardTitle>
            </CardHeader>
            <CardContent>
              <p className='text-3xl font-bold text-gray-900'>{data?.pagination.totalCount || 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='pb-2'>
              <CardTitle className='text-sm font-medium text-gray-600'>Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <p className='text-3xl font-bold text-green-600'>
                ₹{data?.students.reduce((sum, s) => sum + (s.totalPaid || 0), 0).toFixed(2) || '0.00'}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='pb-2'>
              <CardTitle className='text-sm font-medium text-gray-600'>Total Enrollments</CardTitle>
            </CardHeader>
            <CardContent>
              <p className='text-3xl font-bold text-blue-600'>
                {data?.students.reduce((sum, s) => sum + s.totalEnrollments, 0) || 0}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card>
          <CardContent className='pt-6'>
            <div className='flex gap-2'>
              <Input
                placeholder='Search students by name or email...'
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleSearch()}
                className='flex-1'
              />
              <Button onClick={handleSearch}>
                <Search className='w-4 h-4' />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Students Table */}
        <Card>
          <CardHeader>
            <CardTitle>Students List ({data?.pagination.totalCount || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className='text-center py-8'>
                <p>Loading students...</p>
                <p className='text-sm text-gray-500 mt-2'>Fetching data from API...</p>
              </div>
            ) : error ? (
              <div className='text-center py-8'>
                <p className='text-red-600'>Error loading students</p>
                <p className='text-sm text-gray-600 mt-2'>{(error as Error).message}</p>
                <button 
                  onClick={() => refetch()} 
                  className='mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700'
                >
                  Retry
                </button>
              </div>
            ) : !data || data.students.length === 0 ? (
              <div className='text-center py-8 text-gray-500'>
                <p>No students found</p>
                <p className='text-sm mt-2'>Students enrolled in your batches will appear here</p>
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Company/School</TableHead>
                      <TableHead>Courses</TableHead>
                      <TableHead>Enrollments</TableHead>
                      <TableHead>Total Paid</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.students.map(student => (
                      <TableRow key={student.id}>
                        <TableCell>
                          <div>
                            <p className='font-semibold text-gray-900'>{student.name}</p>
                            <p className='text-xs text-gray-500 flex items-center gap-1'>
                              {student.emailVerified && (
                                <span className='text-green-500'>✓</span>
                              )}
                              {student.status}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className='flex items-center gap-2'>
                            <Mail className='w-4 h-4 text-gray-400' />
                            <span className='text-sm'>{student.email}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className='flex items-center gap-2'>
                            <MapPin className='w-4 h-4 text-gray-400' />
                            <span className='text-sm'>{student.profile?.location || 'N/A'}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className='flex items-center gap-2'>
                            <Briefcase className='w-4 h-4 text-gray-400' />
                            <span className='text-sm'>{student.profile?.company || 'N/A'}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className='flex items-center gap-2'>
                            <BookOpen className='w-4 h-4 text-blue-500' />
                            <span className='font-semibold text-blue-600'>
                              {student.courses.length}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className='font-semibold text-purple-600'>
                            {student.totalEnrollments}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className='flex items-center gap-1 text-green-600 font-semibold'>
                            <DollarSign className='w-4 h-4' />
                            ₹{student.totalPaid?.toFixed(2) || '0.00'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button
                            size='sm'
                            variant='outline'
                            onClick={() => navigate(`/teacher/students/${student.id}`)}
                          >
                            <Eye className='w-4 h-4 mr-1' />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {/* Pagination */}
                <div className='flex items-center justify-between mt-6'>
                  <p className='text-sm text-gray-600'>
                    Showing {(page - 1) * 20 + 1} to{' '}
                    {Math.min(page * 20, data.pagination.totalCount)} of{' '}
                    {data.pagination.totalCount} students
                  </p>
                  <div className='flex gap-2'>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      <ChevronLeft className='w-4 h-4' />
                      Previous
                    </Button>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => setPage(p => p + 1)}
                      disabled={!data.pagination.hasMore}
                    >
                      Next
                      <ChevronRight className='w-4 h-4' />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
