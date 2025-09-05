import React, { useState } from 'react';
import { Eye, Download, Trash2, Calendar, FileText, Upload, Edit } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';
import DataDetailModal from './DataDetailModal';
import EditDataModal from './EditDataModal';

interface DataTableProps {
  data: any[];
  loading: boolean;
  onRefresh: () => void;
  onUploadNew?: () => void;
  userId: string;
}

export default function DataTable({ data, loading, onRefresh, onUploadNew, userId }: DataTableProps) {
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this record?')) return;

    try {
      const { error } = await supabase
        .from('extracted_data')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Record deleted successfully');
      onRefresh();
    } catch (error: any) {
      toast.error('Failed to delete record');
    }
  };

  const handleView = (item: any) => {
    setSelectedItem(item);
    setIsDetailModalOpen(true);
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setIsEditModalOpen(true);
  };

  const exportToCSV = () => {
    if (data.length === 0) {
      toast.error('No data to export');
      return;
    }

    const headers = [
      'File Name', 'Bid Number', 'Quantity', 'Bid Date', 'Closing Date',
      'Department Name', 'Organization Name', 'Office Name', 'Item Category',
      'Contract Period', 'MSE Exemption', 'Primary Product Category',
      'Vendor Price', 'Installation Charges', 'Bidding Price', 'EMD Amount',
      'EPBG Percentage', 'Duration of EPBG', 'MII Compliance', 'BOQ',
      'Officer', 'Address', 'City', 'State', 'Scope of Work', 'Website',
      'Model Number', 'Supply Installation', 'Bidding Remark', 'Company 1',
      'Dealer Company', 'If DQ', 'L1 Price', 'Additional Requirement'
    ];

    const csvContent = [
      headers.join(','),
      ...data.map(item => [
        item.file_name, item.bid_number, item.quantity, item.bid_date,
        item.closing_date, item.department_name, item.organization_name,
        item.office_name, item.item_category, item.contract_period,
        item.mse_exemption, item.primary_product_category, item.vendor_price,
        item.installation_charges, item.bidding_price, item.emd_amount,
        item.epbg_percentage, item.duration_of_epbg, item.mii_compliance,
        item.boq, item.officer, item.address, item.city, item.state,
        item.scope_of_work, item.website, item.model_number,
        item.supply_installation, item.bidding_remark, item.company_1,
        item.dealer_company, item.if_dq, item.l1_price, item.additional_requirement
      ].map(field => `"${field || ''}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `extracted_data_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Data exported successfully');
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading your documents...</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-12 text-center">
        <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No documents yet</h3>
        <p className="text-gray-600 mb-6">Upload your first PDF document to get started</p>
        <button
          onClick={onUploadNew}
          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          <Upload className="w-5 h-5 mr-2" />
          Upload PDF
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Export Button */}
      <div className="flex justify-end">
        <button
          onClick={exportToCSV}
          className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
        >
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Document
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bid Details
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Organization
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 truncate max-w-xs">
                          {item.file_name}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-gray-900">
                        {item.bid_number || 'N/A'}
                      </p>
                      <p className="text-xs text-gray-500">
                        Qty: {item.quantity || 'N/A'}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-gray-900">
                        {item.department_name || 'N/A'}
                      </p>
                      <p className="text-xs text-gray-500">
                        closing date: <span> </span>
                        { item.closing_date || 'N/A'}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      item.processing_status === 'completed' 
                        ? 'bg-green-100 text-green-800'
                        : item.processing_status === 'pending'
                        ? 'bg-orange-100 text-orange-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {item.processing_status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-1 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(item.extracted_at).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right space-x-1">
                    <button
                      onClick={() => handleView(item)}
                      className="inline-flex items-center px-3 py-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </button>
                    <button
                      onClick={() => handleEdit(item)}
                      className="inline-flex items-center px-3 py-1 text-xs font-medium text-green-600 hover:text-green-700 hover:bg-green-50 rounded-md transition-colors"
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="inline-flex items-center px-3 py-1 text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedItem && (
        <DataDetailModal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          data={selectedItem}
        />
      )}

      {/* Edit Modal */}
      {editingItem && (
        <EditDataModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingItem(null);
          }}
          data={editingItem}
          onUpdate={onRefresh}
          userId={userId}
        />
      )}
    </div>
  );
}