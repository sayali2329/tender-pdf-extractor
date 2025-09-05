import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';

interface EditDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
  onUpdate: () => void;
  userId: string;
}

export default function EditDataModal({ isOpen, onClose, data, onUpdate, userId }: EditDataModalProps) {
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (data) {
      setFormData({ ...data });
    }
  }, [data]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      
      const { error } = await supabase
        .from('extracted_data')
        .update({
          bid_number: formData.bid_number,
          quantity: formData.quantity,
          bid_date: formData.bid_date,
          closing_date: formData.closing_date,
          department_name: formData.department_name,
          organization_name: formData.organization_name,
          office_name: formData.office_name,
          item_category: formData.item_category,
          contract_period: formData.contract_period,
          mse_exemption: formData.mse_exemption,
          primary_product_category: formData.primary_product_category,
          vendor_price: formData.vendor_price,
          installation_charges: formData.installation_charges,
          bidding_price: formData.bidding_price,
          emd_amount: formData.emd_amount,
          epbg_percentage: formData.epbg_percentage,
          duration_of_epbg: formData.duration_of_epbg,
          mii_compliance: formData.mii_compliance,
          boq: formData.boq,
          officer: formData.officer,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          scope_of_work: formData.scope_of_work,
          website: formData.website,
          model_number: formData.model_number,
          supply_installation: formData.supply_installation,
          bidding_remark: formData.bidding_remark,
          company_1: formData.company_1,
          dealer_company: formData.dealer_company,
          if_dq: formData.if_dq,
          l1_price: formData.l1_price,
          additional_requirement: formData.additional_requirement
        })
        .eq('id', data.id);

      if (error) throw error;
      
      toast.success('Data updated successfully');
      onUpdate();
      onClose();
    } catch (error: any) {
      toast.error('Failed to update data');
      console.error('Error updating data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const formFields = [
    { key: 'bid_number', label: 'Bid Number', type: 'text' },
    { key: 'quantity', label: 'Quantity', type: 'text' },
    { key: 'bid_date', label: 'Bid Date', type: 'date' },
    { key: 'closing_date', label: 'Closing Date', type: 'date' },
    { key: 'department_name', label: 'Department Name', type: 'text' },
    { key: 'organization_name', label: 'Organization Name', type: 'text' },
    { key: 'office_name', label: 'Office Name', type: 'text' },
    { key: 'item_category', label: 'Item Category', type: 'text' },
    { key: 'contract_period', label: 'Contract Period', type: 'text' },
    { key: 'mse_exemption', label: 'MSE Exemption', type: 'text' },
    { key: 'primary_product_category', label: 'Primary Product Category', type: 'text' },
    { key: 'vendor_price', label: 'Vendor Price', type: 'number' },
    { key: 'installation_charges', label: 'Installation Charges', type: 'number' },
    { key: 'bidding_price', label: 'Bidding Price', type: 'number' },
    { key: 'emd_amount', label: 'EMD Amount', type: 'number' },
    { key: 'epbg_percentage', label: 'EPBG Percentage', type: 'number' },
    { key: 'duration_of_epbg', label: 'Duration of EPBG', type: 'text' },
    { key: 'mii_compliance', label: 'MII Compliance', type: 'text' },
    { key: 'boq', label: 'BOQ', type: 'text' },
    { key: 'officer', label: 'Officer', type: 'text' },
    { key: 'address', label: 'Address', type: 'text' },
    { key: 'city', label: 'City', type: 'text' },
    { key: 'state', label: 'State', type: 'text' },
    { key: 'scope_of_work', label: 'Scope of Work', type: 'textarea' },
    { key: 'website', label: 'Website', type: 'text' },
    { key: 'model_number', label: 'Model Number', type: 'text' },
    { key: 'supply_installation', label: 'Supply Installation', type: 'text' },
    { key: 'bidding_remark', label: 'Bidding Remark', type: 'text' },
    { key: 'company_1', label: 'Company 1', type: 'text' },
    { key: 'dealer_company', label: 'Dealer Company', type: 'text' },
    { key: 'if_dq', label: 'If DQ', type: 'text' },
    { key: 'l1_price', label: 'L1 Price', type: 'number' },
    { key: 'additional_requirement', label: 'Additional Requirement', type: 'textarea' }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Edit Extracted Data</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {formFields.map(field => (
              <div key={field.key}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {field.label}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    value={formData[field.key] || ''}
                    onChange={(e) => handleInputChange(field.key, e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                ) : (
                  <input
                    type={field.type}
                    value={formData[field.key] || ''}
                    onChange={(e) => handleInputChange(field.key, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <Save className="w-4 h-4 mr-2" />
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
