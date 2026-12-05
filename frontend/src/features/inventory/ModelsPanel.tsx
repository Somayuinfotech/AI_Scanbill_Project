import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { modelService } from '../../services/model.service.js';
import { ProductModel, ProductModelPayload } from '../../types/model.types.js';
import { Modal } from '../../components/ui/Modal.js';
import { Button } from '../../components/ui/Button.js';
import { Input } from '../../components/ui/Input.js';
import { useToast } from '../../components/ui/Toast.js';
import { Skeleton } from '../../components/ui/Skeleton.js';
import { Layers, Pencil, Trash2 } from 'lucide-react';

export interface ModelsPanelProps {
  /** Set by the parent to open the "Add Model" dialog from outside. */
  createRequest: number;
  onCreateHandled: () => void;
}

const EMPTY_FORM: ProductModelPayload = { name: '', description: '' };

export const ModelsPanel: React.FC<ModelsPanelProps> = ({ createRequest, onCreateHandled }) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingModel, setEditingModel] = useState<ProductModel | null>(null);
  const [formData, setFormData] = useState<ProductModelPayload>(EMPTY_FORM);

  const { data: models, isLoading } = useQuery({
    queryKey: ['models'],
    queryFn: () => modelService.getAllModels(),
  });

  // Products show their model name, so refresh both lists after any change.
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['models'] });
    queryClient.invalidateQueries({ queryKey: ['stocks'] });
  };

  const createMutation = useMutation({
    mutationFn: (data: ProductModelPayload) => modelService.createModel(data),
    onSuccess: () => {
      invalidate();
      showToast('Success', 'Model added successfully', 'success');
      handleCloseModal();
    },
    onError: (err: any) => showToast('Error', err.message || 'Failed to add model', 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: ProductModelPayload }) => modelService.updateModel(id, data),
    onSuccess: () => {
      invalidate();
      showToast('Success', 'Model updated successfully', 'success');
      handleCloseModal();
    },
    onError: (err: any) => showToast('Error', err.message || 'Failed to update model', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => modelService.deleteModel(id),
    onSuccess: () => {
      invalidate();
      showToast('Success', 'Model deleted successfully', 'success');
    },
    onError: (err: any) => showToast('Error', err.message || 'Failed to delete model', 'error'),
  });

  const handleOpenModal = (model?: ProductModel) => {
    setEditingModel(model ?? null);
    setFormData(model ? { name: model.name, description: model.description ?? '' } : EMPTY_FORM);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingModel(null);
  };

  useEffect(() => {
    if (createRequest > 0) {
      handleOpenModal();
      onCreateHandled();
    }
  }, [createRequest]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingModel) {
      updateMutation.mutate({ id: editingModel.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (model: ProductModel) => {
    const linked = Number(model.productCount) || 0;
    const message = linked
      ? `Delete "${model.name}"? ${linked} product(s) use this model and will be left without a model.`
      : `Delete "${model.name}"?`;
    if (confirm(message)) deleteMutation.mutate(model.id);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900/50">
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200">Models</h2>
        <span className="text-xs font-medium bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 px-2.5 py-1 rounded-full">
          {models?.length || 0} Models
        </span>
      </div>

      <div className="overflow-x-auto px-6 pb-6">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
            <tr>
              <th className="px-4 py-5 font-semibold text-[11px] uppercase tracking-wider whitespace-nowrap">Model Name</th>
              <th className="px-4 py-5 font-semibold text-[11px] uppercase tracking-wider">Description</th>
              <th className="px-4 py-5 font-semibold text-[11px] uppercase tracking-wider whitespace-nowrap">Products</th>
              <th className="px-4 py-5 font-semibold text-[11px] uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-4 py-6"><Skeleton className="h-6 w-32 rounded-md" /></td>
                  <td className="px-4 py-6"><Skeleton className="h-5 w-64 rounded-md" /></td>
                  <td className="px-4 py-6"><Skeleton className="h-5 w-10 rounded-md" /></td>
                  <td className="px-4 py-6 text-right"><Skeleton className="h-8 w-20 ml-auto rounded-lg" /></td>
                </tr>
              ))
            ) : models?.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-8 py-20 text-center">
                  <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                    <Layers className="w-12 h-12 mb-4 opacity-50 text-slate-300 dark:text-slate-600" />
                    <p className="text-base font-medium text-slate-600 dark:text-slate-300">No models yet</p>
                    <p className="text-sm mt-1">Add a model so products can be linked to it.</p>
                  </div>
                </td>
              </tr>
            ) : (
              models?.map((model) => (
                <tr key={model.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group">
                  <td className="px-4 py-6 whitespace-nowrap">
                    <div className="font-semibold text-slate-900 dark:text-white text-[15px]">{model.name}</div>
                  </td>
                  <td className="px-4 py-6 text-slate-500 dark:text-slate-400 max-w-md">
                    {model.description || <span className="text-slate-300 dark:text-slate-600">—</span>}
                  </td>
                  <td className="px-4 py-6 text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">
                    {Number(model.productCount) || 0}
                  </td>
                  <td className="px-4 py-6 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleOpenModal(model)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Pencil className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(model)}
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

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingModel ? 'Edit Model' : 'Add Model'}
        description="Products can be linked to this model."
      >
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <Input
            label="Model Name"
            placeholder="e.g. Harrier"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            maxLength={150}
            required
          />
          <div className="w-full space-y-1.5">
            <label htmlFor="model-description" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Description
            </label>
            <textarea
              id="model-description"
              rows={3}
              maxLength={2000}
              placeholder="Optional details, e.g. Tata Harrier 2023, diesel"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-500 transition-all duration-150"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="outline" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending || updateMutation.isPending}>
              {editingModel ? 'Update Model' : 'Add Model'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
