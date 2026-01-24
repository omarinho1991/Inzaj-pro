import React, { useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Archive,
  CheckCircle,
  Download,
  Filter,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Task, TaskStatus } from '../types';
import * as XLSX from 'xlsx';

const Tasks: React.FC = () => {
  const { tasks, addTask, updateTask, deleteTask } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewingTask, setViewingTask] = useState<Task | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [archivingTaskId, setArchivingTaskId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all');
  const [filterAssignee, setFilterAssignee] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const [formData, setFormData] = useState({
    subject: '',
    reference: '',
    referenceDate: '',
    details: '',
    assignedTo: '',
    deadline: '',
    notes: '',
    status: 'pending' as TaskStatus,
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: boolean }>({});

  const resetForm = () => {
    setFormData({
      subject: '',
      reference: '',
      referenceDate: '',
      details: '',
      assignedTo: '',
      deadline: '',
      notes: '',
      status: 'pending',
    });
    setFormErrors({});
    setEditingTask(null);
  };

  const handleOpenModal = (task?: Task) => {
    if (task) {
      setEditingTask(task);
      setFormData({
        subject: task.subject,
        reference: task.reference,
        referenceDate: task.referenceDate,
        details: task.details,
        assignedTo: task.assignedTo,
        deadline: task.deadline,
        notes: task.notes || '',
        status: task.status,
      });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    resetForm();
  };

  const validateForm = () => {
    const errors: { [key: string]: boolean } = {};
    if (!formData.subject) errors.subject = true;
    if (!formData.reference) errors.reference = true;
    if (!formData.referenceDate) errors.referenceDate = true;
    if (!formData.details) errors.details = true;
    if (!formData.assignedTo) errors.assignedTo = true;
    if (!formData.deadline) errors.deadline = true;

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (editingTask) {
      updateTask(editingTask.id, formData);
    } else {
      addTask(formData);
    }

    handleCloseModal();
  };

  const handleView = (task: Task) => {
    setViewingTask(task);
    setShowViewModal(true);
  };

  const handleComplete = (taskId: string) => {
    updateTask(taskId, { status: 'completed' });
  };

  const handleDelete = (taskId: string) => {
    setDeletingTaskId(taskId);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (deletingTaskId) {
      deleteTask(deletingTaskId);
    }
    setShowDeleteConfirm(false);
    setDeletingTaskId(null);
  };

  const handleArchive = (taskId: string) => {
    setArchivingTaskId(taskId);
    setShowArchiveConfirm(true);
  };

  const confirmArchive = () => {
    if (archivingTaskId) {
      updateTask(archivingTaskId, { status: 'archived' });
    }
    setShowArchiveConfirm(false);
    setArchivingTaskId(null);
  };

  const exportToExcel = () => {
    const exportData = filteredTasks.map(task => ({
      'الموضوع': task.subject,
      'المرجع': task.reference,
      'تاريخ المرجع': new Date(task.referenceDate).toLocaleDateString('ar-SA'),
      'التفاصيل': task.details,
      'المكلف': task.assignedTo,
      'آخر أجل': new Date(task.deadline).toLocaleDateString('ar-SA'),
      'الحالة': getStatusLabel(task.status),
      'الملاحظات': task.notes || '',
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'المهام');
    XLSX.writeFile(wb, `المهام_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const getStatusLabel = (status: TaskStatus) => {
    const labels: { [key: string]: string } = {
      pending: 'قيد الانتظار',
      'in-progress': 'قيد التنفيذ',
      completed: 'مكتملة',
      overdue: 'متأخرة',
      archived: 'مؤرشفة',
    };
    return labels[status];
  };

  const getStatusColor = (status: TaskStatus) => {
    const colors: { [key: string]: string } = {
      pending: 'bg-slate-100 text-slate-800',
      'in-progress': 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      overdue: 'bg-red-100 text-red-800',
      archived: 'bg-gray-100 text-gray-800',
    };
    return colors[status];
  };

  const uniqueAssignees = Array.from(new Set(tasks.map(t => t.assignedTo)));

  const filteredTasks = tasks
    .filter(task => task.status !== 'archived')
    .filter(task => {
      const matchesSearch = task.subject.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
      const matchesAssignee = filterAssignee === 'all' || task.assignedTo === filterAssignee;
      return matchesSearch && matchesStatus && matchesAssignee;
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">إدارة المهام</h2>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>مهمة جديدة</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="البحث عن مهمة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-700 dark:text-white"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors dark:text-white"
          >
            <Filter className="w-5 h-5" />
            <span>فلترة</span>
          </button>

          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
          >
            <Download className="w-5 h-5" />
            <span>تصدير Excel</span>
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                الحالة
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as TaskStatus | 'all')}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-600 dark:text-white"
              >
                <option value="all">الكل</option>
                <option value="pending">قيد الانتظار</option>
                <option value="in-progress">قيد التنفيذ</option>
                <option value="completed">مكتملة</option>
                <option value="overdue">متأخرة</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                المكلف
              </label>
              <select
                value={filterAssignee}
                onChange={(e) => setFilterAssignee(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-600 dark:text-white"
              >
                <option value="all">الكل</option>
                {uniqueAssignees.map(assignee => (
                  <option key={assignee} value={assignee}>{assignee}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="text-right py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                  الموضوع
                </th>
                <th className="text-right py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                  المرجع
                </th>
                <th className="text-right py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                  المكلف
                </th>
                <th className="text-right py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                  آخر أجل
                </th>
                <th className="text-right py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                  الحالة
                </th>
                <th className="text-right py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map(task => (
                <tr
                  key={task.id}
                  className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  <td className="py-3 px-4 text-slate-800 dark:text-white">
                    {task.subject}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                    {task.reference}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                    {task.assignedTo}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                    {new Date(task.deadline).toLocaleDateString('ar-SA')}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        task.status
                      )}`}
                    >
                      {getStatusLabel(task.status)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleView(task)}
                        className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg transition-colors"
                        title="معاينة"
                      >
                        <Eye className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleOpenModal(task)}
                        className="p-2 hover:bg-amber-100 dark:hover:bg-amber-900 rounded-lg transition-colors"
                        title="تعديل"
                      >
                        <Edit className="w-4 h-4 text-amber-600" />
                      </button>
                      {task.status !== 'completed' && (
                        <button
                          onClick={() => handleComplete(task.id)}
                          className="p-2 hover:bg-green-100 dark:hover:bg-green-900 rounded-lg transition-colors"
                          title="إنجاز"
                        >
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </button>
                      )}
                      <button
                        onClick={() => handleArchive(task.id)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-lg transition-colors"
                        title="أرشفة"
                      >
                        <Archive className="w-4 h-4 text-slate-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(task.id)}
                        className="p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredTasks.length === 0 && (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400">
              لا توجد مهام
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-6 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                {editingTask ? 'تعديل المهمة' : 'مهمة جديدة'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  موضوع المهمة <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 dark:bg-slate-700 dark:text-white ${
                    formErrors.subject
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-slate-300 dark:border-slate-600 focus:ring-primary-500'
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    المرجع <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.reference}
                    onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 dark:bg-slate-700 dark:text-white ${
                      formErrors.reference
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-slate-300 dark:border-slate-600 focus:ring-primary-500'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    تاريخ المرجع <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.referenceDate}
                    onChange={(e) => setFormData({ ...formData, referenceDate: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 dark:bg-slate-700 dark:text-white ${
                      formErrors.referenceDate
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-slate-300 dark:border-slate-600 focus:ring-primary-500'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  التفاصيل <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.details}
                  onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                  rows={3}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 dark:bg-slate-700 dark:text-white ${
                    formErrors.details
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-slate-300 dark:border-slate-600 focus:ring-primary-500'
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    المكلف <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.assignedTo}
                    onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 dark:bg-slate-700 dark:text-white ${
                      formErrors.assignedTo
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-slate-300 dark:border-slate-600 focus:ring-primary-500'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    آخر أجل <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 dark:bg-slate-700 dark:text-white ${
                      formErrors.deadline
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-slate-300 dark:border-slate-600 focus:ring-primary-500'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  ملاحظات
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-700 dark:text-white"
                />
              </div>

              {editingTask && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    الحالة
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value as TaskStatus })
                    }
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-700 dark:text-white"
                  >
                    <option value="pending">قيد الانتظار</option>
                    <option value="in-progress">قيد التنفيذ</option>
                    <option value="completed">مكتملة</option>
                    <option value="overdue">متأخرة</option>
                  </select>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg transition-colors"
                >
                  {editingTask ? 'حفظ التعديلات' : 'إضافة المهمة'}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-3 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors dark:text-white"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showViewModal && viewingTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-2xl w-full">
            <div className="border-b border-slate-200 dark:border-slate-700 p-6 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                تفاصيل المهمة
              </h3>
              <button
                onClick={() => setShowViewModal(false)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                  الموضوع
                </h4>
                <p className="text-slate-800 dark:text-white">{viewingTask.subject}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    المرجع
                  </h4>
                  <p className="text-slate-800 dark:text-white">{viewingTask.reference}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    تاريخ المرجع
                  </h4>
                  <p className="text-slate-800 dark:text-white">
                    {new Date(viewingTask.referenceDate).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                  التفاصيل
                </h4>
                <p className="text-slate-800 dark:text-white">{viewingTask.details}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    المكلف
                  </h4>
                  <p className="text-slate-800 dark:text-white">{viewingTask.assignedTo}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    آخر أجل
                  </h4>
                  <p className="text-slate-800 dark:text-white">
                    {new Date(viewingTask.deadline).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                  الحالة
                </h4>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    viewingTask.status
                  )}`}
                >
                  {getStatusLabel(viewingTask.status)}
                </span>
              </div>

              {viewingTask.notes && (
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    ملاحظات
                  </h4>
                  <p className="text-slate-800 dark:text-white">{viewingTask.notes}</p>
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 dark:border-slate-700 p-6">
              <button
                onClick={() => setShowViewModal(false)}
                className="w-full py-3 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors dark:text-white"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full mb-4">
                <Trash2 className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
                تأكيد الحذف
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                هل أنت متأكد من حذف هذه المهمة؟ لا يمكن التراجع عن هذا الإجراء.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={confirmDelete}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg transition-colors"
                >
                  نعم، احذف
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-3 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors dark:text-white"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showArchiveConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full mb-4">
                <Archive className="w-8 h-8 text-slate-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
                تأكيد الأرشفة
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                هل أنت متأكد من أرشفة هذه المهمة؟
              </p>
              <div className="flex gap-3">
                <button
                  onClick={confirmArchive}
                  className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-3 rounded-lg transition-colors"
                >
                  نعم، أرشف
                </button>
                <button
                  onClick={() => setShowArchiveConfirm(false)}
                  className="flex-1 py-3 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors dark:text-white"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
