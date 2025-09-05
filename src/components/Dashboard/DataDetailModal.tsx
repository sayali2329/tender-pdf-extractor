import React from 'react';
import { X, FileText, Calendar, Building, MapPin, DollarSign, User } from 'lucide-react';

interface DataDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
}

export default function DataDetailModal({ isOpen, onClose, data }: DataDetailModalProps) {
  if (!isOpen) return null;

  const fields = [
    { label: 'File Name', value: data.file_name, icon: FileText },
    { label: 'Bid Number', value: data.bid_number, icon: FileText },
    { label: 'Quantity', value: data.quantity, icon: null },
    { label: 'Bid Date', value: data.bid_date ? new Date(data.bid_date).toLocaleDateString() : null, icon: Calendar },
    { label: 'Closing Date', value: data.closing_date ? new Date(data.closing_date).toLocaleDateString() : null, icon: Calendar },
    { label: 'Department Name', value: data.department_name, icon: Building },
    { label: 'Organization Name', value: data.organization_name, icon: Building },
    { label: 'Office Name', value: data.office_name, icon: Building },
    { label: 'Item Category', value: data.item_category, icon: null },
    { label: 'Contract Period', value: data.contract_period, icon: null },
    { label: 'MSE Exemption', value: data.mse_exemption, icon: null },
    { label: 'Primary Product Category', value: data.primary_product_category, icon: null },
    { label: 'Vendor Price', value: data.vendor_price ? `${data.vendor_price.toLocaleString()}` : null, icon: DollarSign },
    { label: 'Installation Charges', value: data.installation_charges ? `₹${data.installation_charges.toLocaleString()}` : null, icon: DollarSign },
    { label: 'Bidding Price', value: data.bidding_price ? `₹${data.bidding_price.toLocaleString()}` : null, icon: DollarSign },
    { label: 'EMD Amount', value: data.emd_amount ? `₹${data.emd_amount.toLocaleString()}` : null, icon: DollarSign },
    { label: 'EPBG Percentage', value: data.epbg_percentage ? `${data.epbg_percentage}%` : null, icon: null },
    { label: 'Duration of EPBG', value: data.duration_of_epbg, icon: null },
    { label: 'MII Compliance', value: data.mii_compliance, icon: null },
    { label: 'BOQ', value: data.boq, icon: null },
    { label: 'Officer', value: data.officer, icon: User },
    { label: 'Address', value: data.address, icon: MapPin },
    { label: 'City', value: data.city, icon: MapPin },
    { label: 'State', value: data.state, icon: MapPin },
    { label: 'Scope of Work', value: data.scope_of_work, icon: null },
    { label: 'Website', value: data.website, icon: null },
    { label: 'Model Number', value: data.model_number, icon: null },
    { label: 'Supply Installation', value: data.supply_installation, icon: null },
    { label: 'Bidding Remark', value: data.bidding_remark, icon: null },
    { label: 'Company 1', value: data.company_1, icon: Building },
    { label: 'Dealer Company', value: data.dealer_company, icon: Building },
    { label: 'If DQ', value: data.if_dq, icon: null },
    { label: 'L1 Price', value: data.l1_price ? `₹${data.l1_price.toLocaleString()}` : null, icon: DollarSign },
    { label: 'Additional Requirement', value: data.additional_requirement, icon: null },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Document Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fields.map((field, index) => {
              const Icon = field.icon;
              return (
                <div key={index} className="space-y-2">
                  <div className="flex items-center space-x-2">
                    {Icon && <Icon className="w-4 h-4 text-gray-500" />}
                    <label className="text-sm font-medium text-gray-700">
                      {field.label}
                    </label>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm text-gray-900">
                      {field.value || 'Not available'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}