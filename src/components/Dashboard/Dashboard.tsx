import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import DataTable from './DataTable';
import DashboardStats from './DashboardStats';
import SearchAndFilters from './SearchAndFilters';
import { Upload, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

interface DashboardProps {
  user: any;
  onUploadNew: () => void;
}

export default function Dashboard({ user, onUploadNew }: DashboardProps) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data: extractedData, error } = await supabase
        .from('extracted_data')
        .select('*')
        .order('extracted_at', { ascending: false });

      if (error) throw error;
      setData(extractedData || []);
    } catch (error: any) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user.id]);

  const filteredData = data.filter(item => {
    const matchesSearch = !searchTerm || 
      item.file_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.bid_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.department_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || item.processing_status === statusFilter;

    const matchesDate = (() => {
      if (dateFilter === 'all') return true;
      const now = new Date();
      const itemDate = new Date(item.extracted_at);
      
      switch (dateFilter) {
        case 'today':
          return itemDate.toDateString() === now.toDateString();
        case 'week':
          return (now.getTime() - itemDate.getTime()) <= 7 * 24 * 60 * 60 * 1000;
        case 'month':
          return (now.getTime() - itemDate.getTime()) <= 30 * 24 * 60 * 60 * 1000;
        default:
          return true;
      }
    })();

    return matchesSearch && matchesStatus && matchesDate;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage your extracted PDF data</p>
          </div>
          <div className="flex items-center space-x-3 mt-4 sm:mt-0">
            <button
              onClick={fetchData}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </button>
            <button
              onClick={onUploadNew}
              className="inline-flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload New PDF
            </button>
          </div>
        </div>

        {/* Stats */}
        <DashboardStats data={data} />

        {/* Search and Filters */}
        <SearchAndFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          dateFilter={dateFilter}
          onDateFilterChange={setDateFilter}
        />

        {/* Data Table */}
        <DataTable 
          data={filteredData} 
          loading={loading}
          onRefresh={fetchData}
          onUploadNew={onUploadNew}
          userId={user.id}
        />
      </div>
    </div>
  );
}