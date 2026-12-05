import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { stockService } from '../../services/stock.service.js';
import { modelService } from '../../services/model.service.js';
import { ModelsPanel } from './ModelsPanel.js';
import { cn } from '../../lib/utils.js';
import { Stock, StockPayload } from '../../types/stock.types.js';
import { Modal } from '../../components/ui/Modal.js';
import { Button } from '../../components/ui/Button.js';
import { Input } from '../../components/ui/Input.js';
import { useToast } from '../../components/ui/Toast.js';
import { Skeleton } from '../../components/ui/Skeleton.js';
import { Package, Plus, Pencil, Trash2, IndianRupee, Layers } from 'lucide-react';

type InventoryTab = 'products' | 'models';
import { formatCurrency } from '../../utils/formatCurrency.js';

export interface InventoryViewProps {
  onNavigate: (path: string) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  
  const [activeTab, setActiveTab] = useState<InventoryTab>('products');
  const [modelCreateRequest, setModelCreateRequest] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStock, setEditingStock] = useState<Stock | null>(null);
  const [formData, setFormData] = useState<StockPayload>({
    productName: '',
    modelId: null,
    price: 0,
    quantity: 0,
    totalStock: 0,
    newStock: 0,
  });

  const { data: stocks, isLoading } = useQuery({
    queryKey: ['stocks'],
    queryFn: () => stockService.getAllStocks(),
  });

  const { data: models, isLoading: isModelsLoading } = useQuery({
    queryKey: ['models'],
    queryFn: () => modelService.getAllModels(),
  });

  const createMutation = useMutation({
    mutationFn: (data: StockPayload) => stockService.createStock(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
      queryClient.invalidateQueries({ queryKey: ['models'] });
      showToast('Success', 'Stock added successfully', 'success');
      handleCloseModal();
    },
    onError: (err: any) => showToast('Error', err.message || 'Failed to add stock', 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: StockPayload }) => stockService.updateStock(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
      queryClient.invalidateQueries({ queryKey: ['models'] });
      showToast('Success', 'Stock updated successfully', 'success');
      handleCloseModal();
    },
    onError: (err: any) => showToast('Error', err.message || 'Failed to update stock', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => stockService.deleteStock(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
      queryClient.invalidateQueries({ queryKey: ['models'] });
      showToast('Success', 'Stock deleted successfully', 'success');
    },
    onError: (err: any) => showToast('Error', err.message || 'Failed to delete stock', 'error'),
  });

  const handleOpenModal = (stock?: Stock) => {
    if (stock) {
      setEditingStock(stock);
      setFormData({
        productName: stock.productName,
        modelId: stock.modelId ?? null,
        price: stock.price,
        quantity: stock.quantity,
        totalStock: stock.totalStock,
        newStock: 0,
      });
    } else {
      setEditingStock(null);
      setFormData({ productName: '', modelId: null, price: 0, quantity: 0, totalStock: 0, newStock: 0 });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingStock(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStock) {
      updateMutation.mutate({ id: editingStock.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <div className="space-y-6 pb-6">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-blue-100/70 dark:border-slate-800 bg-gradient-to-r from-[#eef6ff] via-[#f6faff] to-[#fff8ed] dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-850 p-6 sm:p-7 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-600 rounded-xl shadow-md shadow-blue-600/20">
                <Package className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                Inventory Management
              </h1>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2.5 max-w-lg leading-relaxed">
              Manage your products, track their stock levels, and monitor automated AI stock deductions based on bill uploads.
            </p>
          </div>
          <button
            onClick={() => (activeTab === 'products' ? handleOpenModal() : setModelCreateRequest((n) => n + 1))}
            className="shrink-0 w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#0d2149] hover:bg-[#091733] text-white flex items-center justify-center gap-3 shadow-lg shadow-blue-950/20 transition-all font-semibold text-sm"
          >
            <Plus className="w-4 h-4" />
            {activeTab === 'products' ? 'Add Product' : 'Add Model'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div role="tablist" className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
        {([
          { id: 'products', label: 'Products', icon: Package, count: stocks?.length },
          { id: 'models', label: 'Models', icon: Layers, count: models?.length },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 h-9 rounded-lg text-sm font-semibold transition-colors',
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
            {tab.count !== undefined && (
              <span className="text-[11px] font-medium text-slate-400">{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      {activeTab === 'models' ? (
        <ModelsPanel createRequest={modelCreateRequest} onCreateHandled={() => setModelCreateRequest(0)} />
      ) : (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900/50">
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200">
            Product Catalog
          </h2>
          <span className="text-xs font-medium bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 px-2.5 py-1 rounded-full">
            {stocks?.length || 0} Items
          </span>
        </div>
        
        <div className="overflow-x-auto px-6 pb-6">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50/80 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-5 font-semibold text-[11px] uppercase tracking-wider">Product Name</th>
                <th className="px-4 py-5 font-semibold text-[11px] uppercase tracking-wider">Model</th>
                <th className="px-4 py-5 font-semibold text-[11px] uppercase tracking-wider">Price</th>
                <th className="px-4 py-5 font-semibold text-[11px] uppercase tracking-wider">Current Stock</th>
                <th className="px-4 py-5 font-semibold text-[11px] uppercase tracking-wider">Total Added</th>
                <th className="px-4 py-5 font-semibold text-[11px] uppercase tracking-wider">New Stock</th>
                <th className="px-4 py-5 font-semibold text-[11px] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-6"><Skeleton className="h-6 w-40 rounded-md" /></td>
                    <td className="px-4 py-6"><Skeleton className="h-6 w-24 rounded-full" /></td>
                    <td className="px-4 py-6"><Skeleton className="h-5 w-20 rounded-md" /></td>
                    <td className="px-4 py-6"><Skeleton className="h-7 w-24 rounded-full" /></td>
                    <td className="px-4 py-6"><Skeleton className="h-5 w-16 rounded-md" /></td>
                    <td className="px-4 py-6"><Skeleton className="h-5 w-16 rounded-md" /></td>
                    <td className="px-4 py-6 text-right"><Skeleton className="h-8 w-20 ml-auto rounded-lg" /></td>
                  </tr>
                ))
              ) : stocks?.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                      <Package className="w-12 h-12 mb-4 opacity-50 text-slate-300 dark:text-slate-600" />
                      <p className="text-base font-medium text-slate-600 dark:text-slate-300">No products found</p>
                      <p className="text-sm mt-1">Add a product to start tracking inventory.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                stocks?.map((stock) => (
                  <tr key={stock.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group">
                    <td className="px-4 py-6">
                      <div className="font-semibold text-slate-900 dark:text-white text-[15px]">
                        {stock.productName}
                      </div>
                    </td>
                    <td className="px-4 py-6">
                      {stock.model ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/20">
                          <Layers className="w-3 h-3" />
                          {stock.model.name}
                        </span>
                      ) : (
                        <span className="text-slate-300 dark:text-slate-600">—</span>
                      )}
                    </td>
                    <td className="px-4 py-6 font-medium text-slate-600 dark:text-slate-300">
                      {formatCurrency(stock.price)}
                    </td>
                    <td className="px-4 py-6">
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border shadow-sm ${
                        stock.quantity <= 5 
                          ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                      }`}>
                        {stock.quantity} units
                      </span>
                    </td>
                    <td className="px-4 py-6 text-slate-500 dark:text-slate-400 font-medium">
                      {stock.totalStock} units
                    </td>
                    <td className="px-4 py-6 text-slate-500 dark:text-slate-400 font-medium">
                      {stock.newStock} units
                    </td>
                    <td className="px-4 py-6 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleOpenModal(stock)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Are you sure you want to delete this product?')) {
                              deleteMutation.mutate(stock.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingStock ? 'Edit Product' : 'Add Product'}
        description="Enter product details below."
      >
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <Input
            label="Product Name"
            placeholder="e.g. Brake Pads"
            value={formData.productName}
            onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
            required
          />
          <div className="w-full space-y-1.5">
            <label htmlFor="product-model" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Model
            </label>
            <select
              id="product-model"
              value={formData.modelId ?? ''}
              onChange={(e) => setFormData({ ...formData, modelId: e.target.value || null })}
              disabled={isModelsLoading}
              className="w-full min-h-[40px] px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-500 transition-all duration-150 disabled:opacity-60"
            >
              <option value="">{isModelsLoading ? 'Loading models…' : 'No model'}</option>
              {models?.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </select>
            {!isModelsLoading && models?.length === 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No models yet.{' '}
                <button
                  type="button"
                  onClick={() => {
                    handleCloseModal();
                    setActiveTab('models');
                    setModelCreateRequest((n) => n + 1);
                  }}
                  className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Create one
                </button>
              </p>
            )}
          </div>
          <Input
            label="Price"
            type="number"
            step="0.01"
            placeholder="0.00"
            leftIcon={<IndianRupee className="w-4 h-4" />}
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
            required
          />
          <div className="grid grid-cols-3 gap-4">
            <Input
              label="Current Stock"
              type="number"
              placeholder="0"
              value={formData.quantity}
              onChange={(e) => {
                const newQty = Number(e.target.value);
                let newTotal = formData.totalStock;
                
                if (editingStock) {
                  const diff = newQty - editingStock.quantity;
                  if (diff > 0) {
                    newTotal = editingStock.totalStock + diff;
                  } else {
                    newTotal = editingStock.totalStock;
                  }
                } else {
                  newTotal = newQty;
                }

                setFormData({ ...formData, quantity: newQty, totalStock: newTotal });
              }}
              required
            />
            <Input
              label="Total Stock Added"
              type="number"
              placeholder="0"
              value={formData.totalStock}
              disabled
              className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 cursor-not-allowed border-slate-200 dark:border-slate-800"
              onChange={() => {}}
            />
            <Input
              label="New Stock"
              type="number"
              min="0"
              step="1"
              placeholder="0"
              value={formData.newStock}
              onChange={(e) => setFormData({ ...formData, newStock: Number(e.target.value) })}
            />
          </div>
          {formData.newStock > 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              After saving: current stock {formData.quantity + formData.newStock}, total added {formData.totalStock + formData.newStock}.
            </p>
          )}
          
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="outline" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={createMutation.isPending || updateMutation.isPending}
            >
              {editingStock ? 'Update Product' : 'Add Product'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
