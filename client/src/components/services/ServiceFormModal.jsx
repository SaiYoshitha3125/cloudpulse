import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Input, Textarea, Select } from '../common/Input';
import { serviceService } from '../../services/serviceService';
import { getErrorMessage } from '../../services/api';

export default function ServiceFormModal({ isOpen, onClose, onSuccess, service = null }) {
  const isEditing = Boolean(service);

  const [form, setForm] = useState({
    name: '',
    description: '',
    environment: 'production',
    status: 'operational',
    endpoint: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setErrors({});
      if (service) {
        setForm({
          name: service.name || '',
          description: service.description || '',
          environment: service.environment || 'production',
          status: service.status || 'operational',
          endpoint: service.endpoint || '',
        });
      } else {
        setForm({
          name: '',
          description: '',
          environment: 'production',
          status: 'operational',
          endpoint: '',
        });
      }
    }
  }, [isOpen, service]);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) {
      next.name = 'Service name is required';
    } else if (form.name.trim().length > 100) {
      next.name = 'Service name cannot exceed 100 characters';
    }
    if (form.endpoint.trim() && !/^https?:\/\/.+/.test(form.endpoint.trim())) {
      next.endpoint = 'Endpoint must start with http:// or https://';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        environment: form.environment,
        status: form.status,
        endpoint: form.endpoint.trim(),
      };
      if (isEditing) {
        await serviceService.update(service._id, payload);
        toast.success('Service updated successfully');
      } else {
        await serviceService.create(payload);
        toast.success('Service registered successfully');
      }
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save service'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Service' : 'Register New Service'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Service Name"
          placeholder="e.g., Auth Gateway API"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          error={errors.name}
        />

        <Textarea
          label="Description"
          placeholder="Purpose and ownership of this service..."
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          rows={3}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Environment"
            value={form.environment}
            onChange={(e) => setForm((p) => ({ ...p, environment: e.target.value }))}
          >
            <option value="production">Production</option>
            <option value="staging">Staging</option>
            <option value="development">Development</option>
          </Select>

          <Select
            label="Health Status"
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
          >
            <option value="operational">Operational</option>
            <option value="degraded">Degraded</option>
            <option value="down">Down</option>
          </Select>
        </div>

        <Input
          label="Endpoint URL (Optional)"
          placeholder="https://api.cloudpulse.io/health"
          value={form.endpoint}
          onChange={(e) => setForm((p) => ({ ...p, endpoint: e.target.value }))}
          error={errors.endpoint}
        />

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8E2D6]">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEditing ? 'Save Changes' : 'Add Service'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
