import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  FileText,
  TrendingUp,
  Users,
  Clock,
  Download,
  Calendar,
  Award,
  Target,
} from 'lucide-react';

const Reports: React.FC = () => {
  // Mock data - replace with actual API calls
  const reportData = {
    totalClasses: 45,
    totalStudents: 60,
    totalEarnings: 15600,
    averageRating: 4.8,
    monthlyStats: [
      { month: 'Oct', classes: 12, earnings: 4500, students: 60 },
      { month: 'Sep', classes: 10, earnings: 3800, students: 58 },
      { month: 'Aug', classes: 11, earnings: 4200, students: 55 },
      { month: 'Jul', classes: 12, earnings: 4100, students: 52 },
    ],
    topPerformingBatches: [
      { name: 'Math Advanced', students: 25, earnings: 1500, rating: 4.9 },
      { name: 'Physics Fundamentals', students: 20, earnings: 1200, rating: 4.8 },
      { name: 'Chemistry Basics', students: 15, earnings: 900, rating: 4.7 },
    ],
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-black p-6'>
      <div className='mb-8'>
        <div className='bg-gradient-to-br from-indigo-800 via-purple-800 to-pink-900 rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden'>
          <div className='absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.1)_0%,_transparent_70%)]'></div>
          <div className='flex items-center justify-between relative z-10'>
            <div>
              <h1 className='text-3xl font-bold mb-2'>Performance Reports</h1>
              <p className='text-indigo-100 text-lg'>
                Analyze your teaching performance and growth
              </p>
            </div>
            <Button className='bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700'>
              <Download className='h-4 w-4 mr-2' />
              Export Report
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
        <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 hover:border-indigo-500'>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-gray-300 mb-1'>Total Classes</p>
                <p className='text-3xl font-bold text-white mb-1'>{reportData.totalClasses}</p>
                <p className='text-sm text-gray-400'>Conducted</p>
              </div>
              <div className='w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center'>
                <Calendar className='w-6 h-6 text-white' />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 hover:border-indigo-500'>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-gray-300 mb-1'>Total Students</p>
                <p className='text-3xl font-bold text-white mb-1'>{reportData.totalStudents}</p>
                <p className='text-sm text-gray-400'>Taught</p>
              </div>
              <div className='w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center'>
                <Users className='w-6 h-6 text-white' />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 hover:border-indigo-500'>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-gray-300 mb-1'>Total Earnings</p>
                <p className='text-3xl font-bold text-white mb-1'>${reportData.totalEarnings}</p>
                <p className='text-sm text-gray-400'>Lifetime</p>
              </div>
              <div className='w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center'>
                <TrendingUp className='w-6 h-6 text-white' />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 hover:border-indigo-500'>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-gray-300 mb-1'>Average Rating</p>
                <p className='text-3xl font-bold text-white mb-1'>{reportData.averageRating}</p>
                <p className='text-sm text-gray-400'>Out of 5</p>
              </div>
              <div className='w-12 h-12 bg-amber-600 rounded-xl flex items-center justify-center'>
                <Award className='w-6 h-6 text-white' />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trends */}
      <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:border-indigo-500 transition-all duration-300 mb-8'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-indigo-400'>
            <TrendingUp className='w-5 h-5' />
            Monthly Performance
          </CardTitle>
          <CardDescription className='text-gray-300'>
            Your performance over the last 4 months
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            {reportData.monthlyStats.map((month, index) => (
              <div
                key={index}
                className='flex items-center justify-between p-4 bg-gradient-to-r from-indigo-900/50 to-purple-900/50 rounded-xl border border-indigo-700'
              >
                <div className='flex-1'>
                  <h4 className='font-semibold text-white'>{month.month}</h4>
                  <p className='text-sm text-gray-300'>
                    {month.classes} classes • {month.students} students
                  </p>
                </div>
                <div className='text-right'>
                  <p className='text-lg font-bold text-emerald-400'>${month.earnings}</p>
                  <p className='text-sm text-gray-400'>Earnings</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top Performing Batches */}
      <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:border-indigo-500 transition-all duration-300'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-indigo-400'>
            <Target className='w-5 h-5' />
            Top Performing Batches
          </CardTitle>
          <CardDescription className='text-gray-300'>Your most successful batches</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            {reportData.topPerformingBatches.map((batch, index) => (
              <div
                key={index}
                className='flex items-center justify-between p-4 bg-gradient-to-r from-purple-900/50 to-pink-900/50 rounded-xl border border-purple-700'
              >
                <div className='flex-1'>
                  <h4 className='font-semibold text-white'>{batch.name}</h4>
                  <p className='text-sm text-gray-300'>
                    {batch.students} students • {batch.rating} rating
                  </p>
                </div>
                <div className='text-right'>
                  <p className='text-lg font-bold text-emerald-400'>${batch.earnings}</p>
                  <p className='text-sm text-gray-400'>Earnings</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;
