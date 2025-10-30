import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { apiService } from '@/services/api';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Download,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
} from 'lucide-react';

const Earnings: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [earningsData, setEarningsData] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEarningsData();
  }, []);

  const fetchEarningsData = async () => {
    try {
      setLoading(true);
      const [dashboardResponse, paymentsResponse] = await Promise.all([
        apiService.getTeacherDashboard(),
        apiService.getTeacherPayments(),
      ]);

      // Handle wrapped response from API
      const dashboardData =
        'data' in dashboardResponse ? dashboardResponse.data : dashboardResponse;
      setEarningsData(dashboardData);
      setPayments(paymentsResponse);
    } catch (error: any) {
      console.error('Failed to load earnings data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Mock data fallback - remove when API is ready
  if (!earningsData && !loading) {
    const mockData = {
      totalEarnings: 15600,
      availableForPayout: 1200,
      thisMonth: 4500,
      lastMonth: 3800,
      monthlyGrowth: 18.4,
    };
    setEarningsData(mockData);
  }

  if (loading) {
    return (
      <Layout>
        <div className='flex items-center justify-center min-h-[60vh]'>
          <div className='text-center'>
            <Loader2 className='w-16 h-16 animate-spin mx-auto mb-6 text-blue-500' />
            <h2 className='text-3xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent'>
              Loading Earnings
            </h2>
            <p className='text-gray-600'>Fetching your earnings data...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className='space-y-6'>
        {/* Header */}
        <div className='bg-gradient-to-br from-emerald-800 via-green-800 to-teal-900 rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden mb-8'>
          <div className='absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.1)_0%,_transparent_70%)]'></div>
          <div className='flex items-center justify-between relative z-10'>
            <div>
              <h1 className='text-3xl font-bold mb-2'>My Earnings</h1>
              <p className='text-emerald-100 text-lg'>Track your teaching income and payouts</p>
            </div>
            <Button className='bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700'>
              <Download className='h-4 w-4 mr-2' />
              Export Report
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
          <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 hover:border-emerald-500'>
            <CardContent className='p-6'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium text-gray-300 mb-1'>Total Earnings</p>
                  <p className='text-3xl font-bold text-white mb-1'>
                    ₹{earningsData?.totalEarnings || 0}
                  </p>
                  <p className='text-sm text-gray-400'>All time</p>
                </div>
                <div className='w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center'>
                  <DollarSign className='w-6 h-6 text-white' />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 hover:border-emerald-500'>
            <CardContent className='p-6'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium text-gray-300 mb-1'>Available for Payout</p>
                  <p className='text-3xl font-bold text-white mb-1'>
                    ₹{earningsData?.availableForPayout || 0}
                  </p>
                  <p className='text-sm text-gray-400'>Ready to withdraw</p>
                </div>
                <div className='w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center'>
                  <TrendingUp className='w-6 h-6 text-white' />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 hover:border-emerald-500'>
            <CardContent className='p-6'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium text-gray-300 mb-1'>This Month</p>
                  <p className='text-3xl font-bold text-white mb-1'>
                    ₹{earningsData?.thisMonth || 0}
                  </p>
                  <div className='flex items-center text-sm'>
                    <ArrowUpRight className='w-4 h-4 text-green-400 mr-1' />
                    <span className='text-green-400'>+{earningsData?.monthlyGrowth || 0}%</span>
                  </div>
                </div>
                <div className='w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center'>
                  <Calendar className='w-6 h-6 text-white' />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 hover:border-emerald-500'>
            <CardContent className='p-6'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium text-gray-300 mb-1'>Pending Payouts</p>
                  <p className='text-3xl font-bold text-white mb-1'>
                    ₹{earningsData?.pendingPayouts || 0}
                  </p>
                  <p className='text-sm text-gray-400'>Under review</p>
                </div>
                <div className='w-12 h-12 bg-amber-600 rounded-xl flex items-center justify-center'>
                  <TrendingUp className='w-6 h-6 text-white' />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Earnings */}
        <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:border-emerald-500 transition-all duration-300'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-emerald-400'>
              <DollarSign className='w-5 h-5' />
              Recent Earnings
            </CardTitle>
            <CardDescription className='text-gray-300'>Your latest class payments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {(payments.length > 0
                ? payments
                : [
                    {
                      id: 1,
                      batchName: 'Math Advanced',
                      amount: 150,
                      date: '2024-03-20',
                      status: 'paid',
                    },
                    {
                      id: 2,
                      batchName: 'Physics Fundamentals',
                      amount: 120,
                      date: '2024-03-19',
                      status: 'paid',
                    },
                    {
                      id: 3,
                      batchName: 'Chemistry Basics',
                      amount: 100,
                      date: '2024-03-18',
                      status: 'pending',
                    },
                  ]
              ).map(earning => (
                <div
                  key={earning.id}
                  className='flex items-center justify-between p-4 bg-gradient-to-r from-emerald-900/50 to-green-900/50 rounded-xl border border-emerald-700 hover:shadow-lg transition-all duration-200'
                >
                  <div className='flex-1'>
                    <h4 className='font-semibold text-white'>
                      {earning.batch?.name || earning.batchName}
                    </h4>
                    <p className='text-sm text-gray-300'>
                      {new Date(earning.createdAt || earning.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className='flex items-center gap-4'>
                    <span className='text-lg font-bold text-emerald-400'>₹{earning.amount}</span>
                    <Badge
                      className={
                        earning.status === 'paid'
                          ? 'bg-green-600 text-white'
                          : 'bg-amber-600 text-white'
                      }
                    >
                      {earning.status}
                    </Badge>
                    <Button
                      variant='outline'
                      className='border-gray-600 text-gray-300 hover:bg-gray-700'
                      size='sm'
                    >
                      <Eye className='h-4 w-4 mr-2' />
                      Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Earnings;
