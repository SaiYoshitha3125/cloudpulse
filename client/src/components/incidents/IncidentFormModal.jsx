import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Input, Textarea, Select } from '../common/Input';
import { incidentService } from '../../services/incidentService';
import { getErrorMessage } from '../../services/api';

export default function IncidentFormModal({
  isOpen,
  onClose,
  onSuccess,
  incident = null,
  services = [],
  members = [],
}) {
  const isEditing = Boolean(incident);

  const [form, setForm] = useState({
    title: '',
    description: '',
    service: '',
    severity: 'medium',
    assignedTo: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setErrors({});
      if (incident) {
        setForm({
          title: incident.title || '',
          description: incident.description || '',
          service: incident.service?._id || incident.service || '',
          severity: incident.severity || 'medium',
          assignedTo: incident.assignedTo?._id || incident.assignedTo || '',
        });
      } else {
        setForm({
          title: '',
          description: '',
          service: services[0]?._id || '',
          severity: 'medium',
          assignedTo: '',
        });
      }
    }
  }, [isOpen, incident, services]);

  const validate = () => {
    const next = {};
    if (!form.title.trim()) {
      next.title = 'Incident title is required';
    } else if (form.title.trim().length < 3) {
      next.title = 'Title must be at least 3 characters';
    }
    if (!form.description.trim()) {
      next.description = 'Description is required';
    } else if (form.description.trim().length < 10) {
      next.description = 'Description must be at least 10 characters';
    }
    if (!form.service) next.service = 'Please select an associated service';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        service: form.service,
        severity: form.severity,
        assignedTo: form.assignedTo || null,
      };

      if (isEditing) {
        await incidentService.update(incident._id, payload);
        toast.success('Incident updated successfully');
      } else {
        await incidentService.create(payload);
        toast.success('Incident created successfully');
      }
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save incident'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Incident' : 'Report New Incident'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Incident Title"
          placeholder="e.g., Elevated 502 errors on Auth API"
          value={form.title}
          onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          error={errors.title}
        />

        <Textarea
          label="Description"
          placeholder="Describe symptoms, impact, and initial observations..."
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          error={errors.description}
          rows={4}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Associated Service"
            value={form.service}
            onChange={(e) => setForm((p) => ({ ...p, service: e.target.value }))}
            error={errors.service}
          >
            <option value="">Select service...</option>
            {services.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.environment})
              </option>
            ))}
          </Select>

          <Select
            label="Severity"
            value={form.severity}
            onChange={(e) => setForm((p) => ({ ...p, severity: e.target.value }))}
          >
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>
        </div>

        <Select
          label="Assigned Engineer (Optional)"
          value={form.assignedTo}
          onChange={(e) => setForm((p) => ({ ...p, assignedTo: e.target.value }))}
        >
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m._id} value={m._id}>
              {m.name} ({m.role})
            </option>
          ))}
        </Select>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8E2D6]">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEditing ? 'Save Changes' : 'Create Incident'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
