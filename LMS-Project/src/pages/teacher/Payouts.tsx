import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { apiService } from '@/services/api';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Wallet,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Calendar,
  Download,
  Plus,
  Loader2,
} from 'lucide-react';

const Payouts: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [payoutRequests, setPayoutRequests] = useState<any[]>([]);
  const [availableBalance, setAvailableBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayoutData();
  }, []);

  const fetchPayoutData = async () => {
    try {
      setLoading(true);
      const [dashboardResponse, paymentsResponse] = await Promise.all([
        apiService.getTeacherDashboard(),
        apiService.getTeacherPayments(),
      ]);

      // Handle wrapped response from API
      const dashboardData =
        'data' in dashboardResponse ? dashboardResponse.data : dashboardResponse;
      setAvailableBalance(dashboardData.availableForPayout || 0);
      setPayoutRequests(paymentsResponse);
    } catch (error: any) {
      console.error('Failed to load payout data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPayout = async () => {
    try {
      const result = await apiService.requestPayout(availableBalance);
      // Refresh data after request
      fetchPayoutData();
    } catch (error: any) {
      console.error('Failed to request payout:', error);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className='flex items-center justify-center min-h-[60vh]'>
          <div className='text-center'>
            <Loader2 className='w-16 h-16 animate-spin mx-auto mb-6 text-blue-500' />
            <h2 className='text-3xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent'>
              Loading Payouts
            </h2>
            <p className='text-gray-600'>Fetching your payout data...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className='space-y-6'>
        {/* Header */}
        <div className='bg-gradient-to-br from-amber-800 via-orange-800 to-red-900 rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden mb-8'>
          <div className='absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.1)_0%,_transparent_70%)]'></div>
          <div className='flex items-center justify-between relative z-10'>
            <div>
              <h1 className='text-3xl font-bold mb-2'>Payouts</h1>
              <p className='text-amber-100 text-lg'>Manage your payout requests and history</p>
            </div>
            <Button
              className='bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700'
              onClick={handleRequestPayout}
              disabled={availableBalance < 1000}
            >
              <Plus className='h-4 w-4 mr-2' />
              Request Payout
            </Button>
          </div>
        </div>

        {/* Balance Card */}
        <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:border-amber-500 transition-all duration-300 mb-8'>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-gray-300 mb-1'>Available Balance</p>
                <p className='text-4xl font-bold text-emerald-400 mb-2'>₹{availableBalance}</p>
                <p className='text-sm text-gray-400'>Ready for payout request</p>
              </div>
              <div className='w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center'>
                <Wallet className='w-8 h-8 text-white' />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payout History */}
        <Card className='border-0 shadow-xl bg-gray-800/90 backdrop-blur-sm hover:border-amber-500 transition-all duration-300'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-amber-400'>
              <Wallet className='w-5 h-5' />
              Payout History
            </CardTitle>
            <CardDescription className='text-gray-300'>
              Your payout requests and status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {(payoutRequests.length > 0
                ? payoutRequests
                : [
                    {
                      id: 1,
                      amount: 1200,
                      requestedDate: '2024-03-20',
                      status: 'pending',
                      estimatedDate: '2024-03-25',
                      method: 'Bank Transfer',
                    },
                    {
                      id: 2,
                      amount: 800,
                      requestedDate: '2024-03-10',
                      status: 'completed',
                      completedDate: '2024-03-15',
                      method: 'UPI',
                    },
                  ]
              ).map(payout => (
                <div
                  key={payout.id}
                  className='flex items-center justify-between p-4 bg-gradient-to-r from-amber-900/50 to-orange-900/50 rounded-xl border border-amber-700 hover:shadow-lg transition-all duration-200'
                >
                  <div className='flex-1'>
                    <div className='flex items-center gap-2 mb-1'>
                      <h4 className='font-semibold text-white'>₹{payout.amount}</h4>
                      <Badge
                        className={
                          payout.status === 'completed'
                            ? 'bg-green-600 text-white'
                            : payout.status === 'pending'
                              ? 'bg-amber-600 text-white'
                              : 'bg-red-600 text-white'
                        }
                      >
                        {payout.status}
                      </Badge>
                    </div>
                    <p className='text-sm text-gray-300 mb-1'>
                      Requested:{' '}
                      {new Date(payout.requestedAt || payout.requestedDate).toLocaleDateString()}
                    </p>
                    <p className='text-sm text-gray-400'>Method: {payout.method}</p>
                    {payout.status === 'completed' && payout.completedDate && (
                      <p className='text-sm text-gray-400'>
                        Completed: {new Date(payout.completedDate).toLocaleDateString()}
                      </p>
                    )}
                    {payout.status === 'pending' && payout.estimatedDate && (
                      <p className='text-sm text-gray-400'>
                        Estimated: {new Date(payout.estimatedDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className='flex items-center gap-2'>
                    {payout.status === 'completed' && (
                      <CheckCircle className='w-5 h-5 text-green-400' />
                    )}
                    {payout.status === 'pending' && <Clock className='w-5 h-5 text-amber-400' />}
                    {payout.status === 'rejected' && <XCircle className='w-5 h-5 text-red-400' />}
                    <Button
                      variant='outline'
                      className='border-gray-600 text-gray-300 hover:bg-gray-700'
                      size='sm'
                    >
                      <Download className='h-4 w-4 mr-2' />
                      Receipt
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

export default Payouts;
